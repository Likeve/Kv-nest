export const heroPhotos = [
  ["Living room", "livingroom"],
  ["Living room 2", "livingroom2"],
  ["Bedroom", "Bedroom"],
  ["Bathroom", "Bathroom"],
  ["Balcony", "Balcony"],
].map(([name, file]) => ({
  name,
  src: `/images/housing%20pics/${file}.png`,
  thumb: `/images/hero/${file}-thumb.webp`,
  desc: "Property photo",
  real: true,
}));

export const heroCover = "/images/hero/livingroom-cover.webp";

// The three repeated images keep four thumbnails in view at the end of the carousel.
export const heroThumbnails = [...heroPhotos, ...heroPhotos.slice(0, 3)].map((photo, index) => `
  <button type="button" class="thumb${index === 0 ? " active" : ""}" data-index="${index % heroPhotos.length}" aria-label="Show ${photo.name}">
    <img src="${photo.thumb}" alt="" decoding="async"><span>${photo.name}</span>
  </button>`).join("");
