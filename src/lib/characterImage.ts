export function characterImageUrl(id: string): string {
  const ascii = id.normalize('NFD').replace(/\p{Diacritic}/gu, '')
  return `${process.env.SUPABASE_URL}/storage/v1/object/public/character-images/${encodeURIComponent(ascii)}.png`
}

export async function imageExists(url: string): Promise<boolean> {
  try {
    return (await fetch(url, { method: 'HEAD' })).ok
  } catch {
    return false
  }
}

/** Portrait URL if the image exists, else null. */
export async function resolveImage(id: string): Promise<string | null> {
  const url = characterImageUrl(id)
  return (await imageExists(url)) ? url : null
}
