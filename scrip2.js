const cards = [...document.querySelectorAll('.trip-card')];
const wishlistItems = document.getElementById('wishlistItems');
const signInModal = document.getElementById('signInModal');
const bookingModal = document.getElementById('bookingModal');
let currentTrip = null;
let savedTrips = JSON.parse(localStorage.getItem('roamly-wishlist') || '[]');

function setModal(modal, open) {
  modal.classList.toggle('active', open);
  modal.setAttribute('aria-hidden', String(!open));
  if (open) modal.querySelector('button,input')?.focus();
}

function renderWishlist() {
  if (!savedTrips.length) {
    wishlistItems.innerHTML = 'Your saved trips will appear here.';
    return;
  }
  wishlistItems.innerHTML = savedTrips.map(trip => `<div class="wishlist-entry"><span>${trip}</span><button type="button" data-remove="${trip}" aria-label="Remove ${trip} from wishlist">Remove</button></div>`).join('');
}

cards.forEach(card => {
  const trip = card.querySelector('.wishlist-btn').dataset.trip;
  const saved = savedTrips.includes(trip);
  const wishlistButton = card.querySelector('.wishlist-btn');
  wishlistButton.text = saved ? '♥ Saved' : '♡ Add to Wishlist';
  if (saved) wishlistButton.textContent = '♥ Saved';

  wishlistButton.addEventListener('click', () => {
    if (savedTrips.includes(trip)) savedTrips = savedTrips.filter(item => item !== trip);
    else savedTrips.push(trip);
    localStorage.setItem('roamly-wishlist', JSON.stringify(savedTrips));
    wishlistButton.textContent = savedTrips.includes(trip) ? '♥ Saved' : '♡ Add to Wishlist';
    renderWishlist();
  });

  card.querySelector('.book-trip-btn').addEventListener('click', () => openBooking(trip, Number(card.dataset.nightlyRate)));
});

wishlistItems.addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  savedTrips = savedTrips.filter(trip => trip !== button.dataset.remove);
  localStorage.setItem('roamly-wishlist', JSON.stringify(savedTrips));
  cards.forEach(card => {
    const trip = card.querySelector('.wishlist-btn').dataset.trip;
    if (trip === button.dataset.remove) card.querySelector('.wishlist-btn').textContent = '♡ Add to Wishlist';
  });
  renderWishlist();
});

function openBooking(trip, nightlyRate) {
  currentTrip = { trip, nightlyRate };
  document.getElementById('bookingDestination').textContent = `${trip} · $${nightlyRate} per night`;
  document.getElementById('bookingOptions').hidden = true;
  document.getElementById('bookingForm').hidden = false;
  document.getElementById('bookingConfirmation').textContent = '';
  document.getElementById('bookingError').textContent = '';
  setModal(bookingModal, true);
  updateEstimate();
}

function daysBetween(start, end) {
  const startTime = new Date(`${start}T00:00:00`).getTime();
  const endTime = new Date(`${end}T00:00:00`).getTime();
  if (!startTime || !endTime || endTime <= startTime) return 0;
  return Math.round((endTime - startTime) / 86400000);
}

function updateEstimate() {
  const start = document.getElementById('startDate').value;
  const end = document.getElementById('endDate').value;
  const adults = Math.max(1, Number(document.getElementById('adultCount').value) || 1);
  const children = Math.max(0, Number(document.getElementById('childCount').value) || 0);
  const infants = Math.max(0, Number(document.getElementById('infantCount').value) || 0);
  const days = daysBetween(start, end);
  if (!days) {
    document.getElementById('estimatedCost').textContent = '$0';
    document.getElementById('estimateNote').textContent = 'Choose valid dates to see an estimate.';
    return;
  }
  const travellers = adults + (children * 0.7);
  const estimate = Math.round(currentTrip.nightlyRate * days * travellers);
  document.getElementById('estimatedCost').textContent = `$${estimate.toLocaleString()}`;
  document.getElementById('estimateNote').textContent = `${days} nights · ${adults + children + infants} traveller(s) · room and experience estimate`;
}

['startDate','endDate','adultCount','childCount','infantCount'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateEstimate);
});

document.getElementById('bookingForm').addEventListener('submit', event => {
  event.preventDefault();
  const start = document.getElementById('startDate').value;
  const end = document.getElementById('endDate').value;
  const error = document.getElementById('bookingError');
  if (!start || !end || daysBetween(start, end) <= 0) {
    error.textContent = 'Choose a valid start and end date.';
    return;
  }
  error.textContent = '';
  document.getElementById('bookingForm').hidden = true;
  document.getElementById('bookingOptions').hidden = false;
  updateBookingSummary();
});

function updateBookingSummary() {
  const selected = document.querySelector('input[name="bookingOption"]:checked')?.value || 'standard';
  const base = document.getElementById('estimatedCost').textContent;
  const extra = selected === 'flexible' ? 35 : 0;
  document.getElementById('bookingSummary').textContent = `${currentTrip.trip}: ${base}${extra ? ` + $${extra} flexible booking fee` : ' · standard booking'}`;
}

document.querySelectorAll('input[name="bookingOption"]').forEach(option => option.addEventListener('change', updateBookingSummary));
document.getElementById('backToDetails').addEventListener('click', () => { document.getElementById('bookingOptions').hidden = true; document.getElementById('bookingForm').hidden = false; });
document.getElementById('confirmBooking').addEventListener('click', () => { document.getElementById('bookingConfirmation').textContent = `Booking confirmed for ${currentTrip.trip}.`; });

document.getElementById('closeBookingModal').addEventListener('click', () => setModal(bookingModal, false));
document.getElementById('signInBtn').addEventListener('click', () => setModal(signInModal, true));
document.getElementById('closeModal').addEventListener('click', () => setModal(signInModal, false));
document.getElementById('signInForm').addEventListener('submit', event => { event.preventEvent?.(); event.preventDefault(); document.getElementById('loginMessage').textContent = 'Sign-in details saved. Welcome to Roamly.'; });

document.querySelectorAll('.modal').forEach(modal => modal.addEventListener('mousedown', event => { if (event.target === modal) setModal(modal, false); }));
document.addEventListener('keydown', event => { if (event.key === 'Escape') document.querySelectorAll('.modal.active').forEach(modal => setModal(modal, false)); });

document.getElementById('searchBtn').addEventListener('click', () => {
  const query = document.getElementById('destination').value.trim().toLowerCase();
  cards.forEach(card => {
    const text = `${card.querySelector('h3').textContent} ${card.querySelector('.card-info p').textContent}`.toLowerCase();
    card.hidden = Boolean(query) && !text.includes(query);
  });
  document.getElementById('destinations').scrollIntoView({ behavior: 'smooth' });
});

renderWishlist();
