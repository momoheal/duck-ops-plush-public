// Vertically authored counterparts to the existing landscape plates.
// By design, a missing image and a substituted rescue cast retain the full
// landscape plate rather than cropping or showing the wrong companion.
const plates = import.meta.glob('../assets/new-campaign/portrait-dec19/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
}) as Record<string, string>;

const sceneIds = new Set(['sleep', 'wake', 'playland-chapter-end', 'bedroom-chapter-end', 'spool-chapter-end', 'hatchery-chapter-end', 'island-chapter-end', 'home-last-thread', 'home']);

export function portraitArtFor(id: string, { alternate = false } = {}): string | undefined {
  if (alternate || !sceneIds.has(id)) return undefined;
  return plates[`../assets/new-campaign/portrait-dec19/${id}.webp`];
}

