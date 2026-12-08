// Add or replace these image files in the images folder.
const photos = [
  "images/photo1.jpg",
  "images/photo2.jpg",
  "images/photo3.jpg",
  "images/photo4.jpg",
  "images/photo5.jpg"
];

const stage = document.getElementById("stage");

if (!stage) {
  console.error('Cannot create the photo orbit: element "#stage" was not found.');
} else {
  const orbit = document.createElement("div");
  orbit.className = "orbit";

  photos.forEach((src, index) => {
    const item = document.createElement("div");
    item.className = "item";
    item.style.setProperty("--a", `${index * (360 / photos.length)}deg`);

    const keep = document.createElement("div");
    keep.className = "keep";

    const flip = document.createElement("div");
    flip.className = "flip";
    flip.style.backgroundImage = `url("${src}")`;
    flip.style.setProperty("--d", `${-index * 1.2}s`);

    keep.appendChild(flip);
    item.appendChild(keep);
    orbit.appendChild(item);
  });

  stage.appendChild(orbit);
}
