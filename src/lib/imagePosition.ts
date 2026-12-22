// Portraits are cropped from the top by default, which suits full-body art.
// A few images are tight panels where the face sits lower.
const IMAGE_POSITION: Record<string, string> = {
  Nerona_Imu: '50% 42%',
}

export const imagePosition = (id: string) => IMAGE_POSITION[id] ?? 'top'
