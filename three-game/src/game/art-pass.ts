// Baked at build time; ordinary builds ship the fully accumulated artwork.
const requested = Number(import.meta.env.VITE_ART_PASS ?? 15);
export const ART_PASS = Number.isInteger(requested) && requested >= 6 && requested <= 15 ? requested : 15;
