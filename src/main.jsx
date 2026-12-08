import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, CalendarDays, ChevronDown, Heart, MapPin, Menu, Minus,
  Plus, Search, Star, X
} from 'lucide-react';
import './styles.css';

const destinations = [
  { id: 'amalfi', name: 'Amalfi Coast', country: 'Italy', region: 'Europe', days: 6, rating: 4.96, price: 1290, badge: 'Most loved', copy: 'Sun-drenched villages and hidden coves', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=85' },
  { id: 'bali', name: 'Ubud, Bali', country: 'Indonesia', region: 'Asia', days: 8, rating: 4.91, price: 980, badge: 'Culture & calm', copy: 'A slower rhythm in the heart of the jungle', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=85' },
  { id: 'kyoto', name: 'Kyoto', country: 'Japan', region: 'Asia', days: 7, rating: 4.98, price: 1540, badge: 'Seasonal pick', copy: 'Quiet lanes, tea houses, and timeless temples', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85' },
  { id: 'marrakech', name: 'Marrakech', country: 'Morocco', region: 'Africa', days: 5, rating: 4.89, price: 870, badge: 'New journey', copy: 'Lantern-lit riads and the colors of the medina', image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1200&q=85' },
  { id: 'patagonia', name: 'Patagonia', country: 'Argentina', region: 'South America', days: 9, rating: 4.97, price: 2190, badge: 'For the wild', copy: 'Big skies and trails at the edge of the world', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85' },
  { id: 'santorini', name: 'Santorini', country: 'Greece', region: 'Europe', days: 5, rating: 4.94, price: 1120, badge: 'Island time', copy: 'Clifftop sunsets and salt-blue horizons', image: 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?auto=format&fit=crop&w=1200&q=85' }
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [region, setRegion] = useState('All places');
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('roamly-saved') || '[]'));
  const [modal, setModal] = useState(null);
  const [dateRange, setDateRange] = useState({ departure: '', return: '' });
  const [travellers, setTravellers] = useState({ adults: 2, children: 0, infants: 0 });
  const [selectedTrip, setSelectedTrip] = useState(destinations[0]);

  useEffect(() => localStorage.setItem('roamly-saved', JSON.stringify(saved)), [saved]);

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && setModal(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const sections = [...document.querySelectorAll('section[id]')];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (visible) history.replaceState(null, '', `#${visible.target.id}`);
    }, { rootMargin: '-35% 0px -55%', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const filtered = useMemo(() => destinations.filter((trip) => {
    const regionMatch = region === 'All places' || trip.region === region;
    const text = `${trip.name} ${trip.country} ${trip.region}`.toLowerCase();
    return regionMatch && (!query.trim() || text.includes(query.trim().toLowerCase()));
  }), [region, query]);

  const toggleSaved = (id) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const totalTravellers = travellers.adults + travellers.children + travellers.infants;
  const estimated = selectedTrip.price * totalTravellers;

  const openBooking = (trip) => {
    setSelectedTrip(trip);
    setModal('booking');
  };

  const scrollTo = (id) => {
    setMenuOpen(false);
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header className="header">
        <a className="brand" href="#top" onClick={(event) => { event.preventDefault(); scrollTo('#top'); }}>roamly<span>.</span></a>
        <button className="icon-button menu-button" aria-label="Toggle menu" onClick={() => setMenuOpen((open) => !open)}><Menu /></button>
        <nav className={menuOpen ? 'nav open' : 'nav'}>
          <a href="#destinations" onClick={(event) => { event.preventDefault(); scrollTo('#destinations'); }}>Explore</a>
          <a href="#experiences" onClick={(event) => { event.preventDefault(); scrollTo('#experiences'); }}>Experiences</a>
          <a href="#about" onClick={(event) => { event.preventDefault(); scrollTo('#about'); }}>Our story</a>
          <button className="sign-in" onClick={() => setModal('signin')}>Sign in</button>
        </nav>
        <button className="host-link" onClick={() => scrollTo('#about')}>Become a host <ArrowRight /></button>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="hero-content">
            <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
            <h1>Find your<br /><em>somewhere.</em></h1>
            <p className="hero-copy">Thoughtful trips for the places that stay with you.</p>
            <a className="text-link" href="#destinations" onClick={(event) => { event.preventDefault(); scrollTo('#destinations'); }}>Discover our journeys <ArrowRight /></a>
          </div>
          <div className="search-bar">
            <label className="search-field">
              <Search />
              <span><b>Where to?</b><input aria-label="Search destinations" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try Kyoto or the coast" /></span>
            </label>
            <button className="date-field" onClick={() => setModal('dates')}>
              <CalendarDays /><span><b>When</b>{dateRange.departure ? `${dateRange.departure} — ${dateRange.return}` : 'Anytime'}<ChevronDown /></span>
            </button>
            <button className="find-button" onClick={() => scrollTo('#destinations')}><Search />Find a trip</button>
          </div>
        </section>

        <section className="benefits">
          <span><b>Thoughtfully vetted stays</b></span><span><b>Small groups, always</b></span><span><b>Local, in all the right ways</b></span><span><b>4.9/5</b><small>from 2,400+ happy travellers</small></span>
        </section>

        <section className="destinations" id="destinations">
          <div className="section-heading"><div><p className="eyebrow">✳ FIND YOUR PLACE</p><h2>Somewhere worth<br /><em>getting lost.</em></h2></div><p>Small-group journeys, thoughtfully put together.<br />Big on feeling. Never just a checklist.</p></div>
          <div className="filters">
            <div role="tablist" aria-label="Filter by region">
              {['All places', 'Europe', 'Asia', 'Africa', 'South America'].map((item) => <button key={item} role="tab" aria-selected={region === item} className={region === item ? 'active' : ''} onClick={() => setRegion(item)}>{item}</button>)}
            </div>
            {query && <span>Results for “{query}”</span>}
          </div>
          {filtered.length ? <div className="trip-grid">
            {filtered.map((trip) => <article className="trip-card" key={trip.id}>
              <div className="trip-image"><img src={trip.image} alt={`${trip.name}, ${trip.country}`} /><span>{trip.badge}</span><button className={saved.includes(trip.id) ? 'save-button saved' : 'save-button'} aria-label={saved.includes(trip.id) ? 'Remove saved trip' : 'Save trip'} aria-pressed={saved.includes(trip.id)} onClick={() => toggleSaved(trip.id)}><Heart /></button></div>
              <div className="trip-info"><div className="trip-title"><div><h3>{trip.name}</h3><p><MapPin />{trip.country} · {trip.days} days</p></div><p className="rating"><Star />{trip.rating}</p></div><p className="copy">{trip.copy}</p><div className="trip-actions"><p><b>${trip.price.toLocaleString()}</b> / person</p><button onClick={() => openBooking(trip)}>Explore <ArrowRight /></button></div></div>
            </article>)}
          </div> : <div className="empty"><Search /><h3>No places found just yet</h3><p>Try a different search or browse all of our journeys.</p><button onClick={() => { setQuery(''); setRegion('All places'); }}>See all places</button></div>}
        </section>

        <section className="story" id="about"><img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2000&q=85" alt="Mountain lake at golden hour" /><div className="story-copy"><p className="eyebrow">TRAVEL, WITH A LITTLE MORE SOUL</p><h2>Go a little further.<em>Feel a lot more.</em></h2><a href="#experiences" onClick={(event) => { event.preventDefault(); scrollTo('#experiences'); }}>The Roamly difference <ArrowRight /></a></div></section>

        <section className="experiences" id="experiences"><div className="section-heading"><div><p className="eyebrow">✳ A GOOD PLACE TO START</p><h2>Journeys with<br />a point of view.</h2></div><p>All the good bits, already thought through.<br />Just bring your sense of wonder.</p></div></section>
      </main>

      {saved.length > 0 && <button className="wishlist" onClick={() => { setQuery(''); setRegion('All places'); scrollTo('#destinations'); }}>{saved.length} saved</button>}

      {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}>
        <div className="modal" role="dialog" aria-modal="true">
          <button className="modal-close icon-button" aria-label="Close" onClick={() => setModal(null)}><X /></button>
          {modal === 'signin' && <form onSubmit={(event) => { event.preventDefault(); setModal(null); }}><p className="eyebrow">WELCOME BACK</p><h2>Sign in to Roamly</h2><label>Email<input type="email" required placeholder="you@example.com" /></label><label>Password<input type="password" required placeholder="••••••••" /></label><button className="primary-button" type="submit">Sign in</button></form>}
          {modal === 'dates' && <form onSubmit={(event) => { event.preventDefault(); setModal(null); }}><p className="eyebrow">CHOOSE YOUR TIME</p><h2>When are you travelling?</h2><div className="date-inputs"><label>Departure<input type="date" value={dateRange.departure} onChange={(event) => setDateRange((range) => ({ ...range, departure: event.target.value }))} required /></label><label>Return<input type="date" value={dateRange.return} min={dateRange.departure} onChange={(event) => setDateRange((range) => ({ ...range, return: event.target.value }))} required /></label></div><button className="primary-button" type="submit">Apply dates</button></form>}
          {modal === 'booking' && <><p className="eyebrow">LET'S MAKE IT HAPPEN</p><h2>{selectedTrip.name}</h2><p>{selectedTrip.country} · {selectedTrip.days} days · from ${selectedTrip.price.toLocaleString()} / person</p><div className="booking-dates"><label>Departure<input type="date" value={dateRange.departure} onChange={(event) => setDateRange((range) => ({ ...range, departure: event.target.value }))} /></label><label>Return<input type="date" value={dateRange.return} min={dateRange.departure} onChange={(event) => setDateRange((range) => ({ ...range, return: event.target.value }))} /></label></div><div className="traveller-count"><div><b>Travellers</b><span>{totalTravellers} travellers</span></div>{[['adults','Adults','Ages 13+'],['children','Children','Ages 2–12'],['infants','Infants','Under 2']].map(([key,title,caption]) => <div className="traveller-row" key={key}><div><b>{title}</b><small>{caption}</small></div><div><button aria-label={`Remove ${title.toLowerCase()}`} disabled={travellers[key] === (key === 'adults' ? 1 : 0)} onClick={() => setTravellers((value) => ({ ...value, [key]: value[key] - 1 }))}><Minus /></button><b>{travellers[key]}</b><button aria-label={`Add ${title.toLowerKeyCase?.() || key}`} onClick={() => setTravellers((value) => ({ ...value, [key]: value[key] + 1 }))}><Plus /></button></div></div>)}</div><p className="estimate">Estimated from <b>${estimated.toLocaleString()}</b></p><button className="primary-button full-button" disabled={!dateRange.departure || !dateRange.return} onClick={() => setModal('confirmation')}>Continue to booking</button></>}
          {modal === 'confirmation' && <><p className="eyebrow">YOU'RE ALL SET</p><h2>Booking request ready</h2><p>Your dates and traveller details are ready for {selectedTrip.name}. This demo does not process payments.</p><button className="primary-button full-button" onClick={() => setModal(null)}>Keep exploring</button></>}
        </div>
      </div>}

      <footer><a className="brand" href="#top">roamly<span>.</span></a><p>Go well. Come back different.</p><small>© {new Date().getFullYear()} Roamly Travel Co.</small></footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
