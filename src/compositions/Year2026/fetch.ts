import { supabase } from '../../lib/supabase'
import { resolveImage } from '../../lib/characterImage'

const YEAR = 2026

const STRAW_HAT_IDS = [
  'Monkey_D._Luffy',
  'Roronoa_Zoro',
  'Nami',
  'Usopp',
  'Sanji',
  'Tony_Tony_Chopper',
  'Nico_Robin',
  'Franky',
  'Brook',
  'Jinbe',
]

export interface YearCharacter {
  id: string
  name: string
  imageUrl: string | null
  /** Chapters appeared in during the year. */
  count: number
}

export interface ChapterStat {
  chapter: number
  title: string
  cast: number
}

export interface Comeback extends YearCharacter {
  lastSeen: number
  lastArc: string | null
  returnedIn: number
  gap: number
}

export interface Debut extends YearCharacter {
  debut: number
}

export interface Wrapped2026Snapshot {
  year: number
  firstChapter: number
  lastChapter: number
  chapterCount: number
  characterCount: number
  arcTitles: string[]
  busiest: ChapterStat
  quietest: ChapterStat
  strawHats: YearCharacter[]
  topOthers: YearCharacter[]
  debuts: Debut[]
  comebacks: Comeback[]
}

export interface Comebacks2026Snapshot {
  year: number
  lastChapter: number
  comebacks: Comeback[]
}

async function loadYear() {
  const [chaptersRes, arcsRes, charsRes] = await Promise.all([
    supabase
      .from('chapter')
      .select('number, title, date')
      .gte('date', `${YEAR}-01-01`)
      .lt('date', `${YEAR + 1}-01-01`)
      .order('number'),
    supabase.from('arc').select('title, start_chapter, end_chapter').order('start_chapter'),
    supabase.from('character').select('id, name, chapter_list'),
  ])
  for (const r of [chaptersRes, arcsRes, charsRes]) if (r.error) throw new Error(r.error.message)

  const chapters = chaptersRes.data as { number: number; title: string }[]
  if (!chapters.length) throw new Error(`No ${YEAR} chapters found`)
  const lo = chapters[0].number
  const hi = chapters[chapters.length - 1].number
  const arcs = arcsRes.data as { title: string; start_chapter: number; end_chapter: number }[]
  const arcOf = (ch: number) =>
    arcs.find((a) => ch >= a.start_chapter && ch <= a.end_chapter)?.title ?? null

  const characters = (charsRes.data as { id: string; name: string | null; chapter_list: number[] | null }[])
    .filter((c) => c.name && c.chapter_list?.some((ch) => ch >= lo && ch <= hi))
    .map((c) => {
      const list = [...c.chapter_list!].sort((a, b) => a - b)
      const inYear = list.filter((ch) => ch >= lo && ch <= hi)
      return {
        id: c.id,
        name: c.name!,
        count: inYear.length,
        inYear,
        debut: list[0],
        lastBefore: list.filter((ch) => ch < lo).at(-1) ?? null,
      }
    })

  return { chapters, lo, hi, arcs, arcOf, characters }
}

type YearData = Awaited<ReturnType<typeof loadYear>>

async function withImage<T extends { id: string }>(c: T): Promise<T & { imageUrl: string | null }> {
  return { ...c, imageUrl: await resolveImage(c.id) }
}

const toYearCharacter = ({ id, name, count }: YearData['characters'][number]) =>
  withImage({ id, name, count })

function comebacks({ characters, arcOf }: YearData, limit: number): Promise<Comeback[]> {
  return Promise.all(
    characters
      .filter((c) => c.lastBefore !== null)
      .map((c) => ({ c, gap: c.inYear[0] - c.lastBefore! }))
      .sort((a, b) => b.gap - a.gap)
      .slice(0, limit)
      .map(({ c, gap }) =>
        withImage({
          id: c.id,
          name: c.name,
          count: c.count,
          lastSeen: c.lastBefore!,
          lastArc: arcOf(c.lastBefore!),
          returnedIn: c.inYear[0],
          gap,
        })
      )
  )
}

export async function loadComebacks2026Snapshot(): Promise<Comebacks2026Snapshot> {
  const data = await loadYear()
  return { year: YEAR, lastChapter: data.hi, comebacks: await comebacks(data, 8) }
}

export async function loadWrapped2026Snapshot(): Promise<Wrapped2026Snapshot> {
  const data = await loadYear()
  const { chapters, lo, hi, arcs, characters } = data
  const byCount = [...characters].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))

  const stats = chapters.map((ch) => ({
    chapter: ch.number,
    title: ch.title,
    cast: characters.filter((c) => c.inYear.includes(ch.number)).length,
  }))
  const busiest = stats.reduce((a, b) => (b.cast > a.cast ? b : a))
  const quietest = stats.reduce((a, b) => (b.cast < a.cast ? b : a))

  const strawHats = byCount.filter((c) => STRAW_HAT_IDS.includes(c.id))
  const topOthers = byCount.filter((c) => !STRAW_HAT_IDS.includes(c.id)).slice(0, 5)
  const debuts = characters
    .filter((c) => c.debut >= lo)
    .sort((a, b) => a.debut - b.debut || b.count - a.count)

  return {
    year: YEAR,
    firstChapter: lo,
    lastChapter: hi,
    chapterCount: chapters.length,
    characterCount: characters.length,
    arcTitles: arcs.filter((a) => a.start_chapter <= hi && a.end_chapter >= lo).map((a) => a.title),
    busiest,
    quietest,
    strawHats: await Promise.all(strawHats.map(toYearCharacter)),
    topOthers: await Promise.all(topOthers.map(toYearCharacter)),
    debuts: await Promise.all(
      debuts.map(({ id, name, count, debut }) => withImage({ id, name, count, debut }))
    ),
    comebacks: await comebacks(data, 4),
  }
}

export interface YearStat {
  year: number
  chapters: number
  characters: number
  debuts: number
  avgCast: number
}

export interface Compare2026Snapshot {
  year: number
  lastChapter: number
  /** Full publication years only (1997 started in July, so it is left out). */
  years: YearStat[]
}

export async function loadCompare2026Snapshot(): Promise<Compare2026Snapshot> {
  const [chaptersRes, charsRes] = await Promise.all([
    supabase.from('chapter').select('number, date').order('number'),
    supabase.from('character').select('id, chapter_list'),
  ])
  for (const r of [chaptersRes, charsRes]) if (r.error) throw new Error(r.error.message)

  const yearOf = new Map<number, number>()
  for (const c of chaptersRes.data as { number: number; date: string | null }[]) {
    const y = c.date ? Number(c.date.slice(0, 4)) : NaN
    if (y >= 1998 && y <= YEAR) yearOf.set(c.number, y)
  }

  const stats = new Map<number, { chapters: number; cast: number; characters: Set<string>; debuts: number }>()
  const statFor = (y: number) => {
    if (!stats.has(y)) stats.set(y, { chapters: 0, cast: 0, characters: new Set(), debuts: 0 })
    return stats.get(y)!
  }
  for (const y of yearOf.values()) statFor(y).chapters++
  for (const c of charsRes.data as { id: string; chapter_list: number[] | null }[]) {
    const list = c.chapter_list ?? []
    if (!list.length) continue
    for (const ch of list) {
      const y = yearOf.get(ch)
      if (y === undefined) continue
      statFor(y).cast++
      statFor(y).characters.add(c.id)
    }
    const debutYear = yearOf.get(Math.min(...list))
    if (debutYear !== undefined) statFor(debutYear).debuts++
  }

  return {
    year: YEAR,
    lastChapter: Math.max(...yearOf.keys()),
    years: [...stats.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, s]) => ({
        year,
        chapters: s.chapters,
        characters: s.characters.size,
        debuts: s.debuts,
        avgCast: Math.round((s.cast / s.chapters) * 10) / 10,
      })),
  }
}
