import { supabase } from '../../lib/supabase'
import {
  computeRaceFrames,
  hashId,
  type RaceComputeInput,
  type RaceFrame,
} from '../../lib/appearanceRace'

const STRAW_HAT_IDS = new Set([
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
])

// Last pre-timeskip chapter. Marineford / Sabo letter-from-Luffy era;
// chapter 598 is the first post-skip chapter. Keeps the race in the
// "classic" East Blue → Marineford run where non-SHP characters surge
// most cleanly arc-by-arc.
const MAX_CHAPTER = 597

export interface RaceCharacterInfo {
  id: string
  name: string
  imageUrl: string | null
  color: string
}

/** Compact frame: just chapter + (id, score) pairs. Characters resolved
 *  separately via the lookup so we don't repeat names 11,000 times. */
export interface CompactRaceFrame {
  chapter: number
  entries: { id: string; score: number }[]
}

export interface ArcRange {
  title: string
  startChapter: number
  endChapter: number
}

export interface AppearanceRaceSnapshot {
  characters: RaceCharacterInfo[]
  frames: CompactRaceFrame[]
  minChapter: number
  maxChapter: number
  windowSize: number
  topN: number
  /** Theoretical ceiling so the composition can normalize bar widths. */
  maxScore: number
  /** Sample interval — every Nth chapter is included; null = every chapter. */
  sampleEvery: number
  /** Ordered by startChapter ascending. Used to label the current arc. */
  arcs: ArcRange[]
  /** Optional overrides for reels built on this component. */
  copy?: RaceCopy
  raceFrames?: number
  endHoldFrames?: number
  theme?: 'blue' | 'sunny'
}

export interface RaceCopy {
  kicker: string
  title: string
  subtitle: string
  meta: string
}

interface RaceOptions {
  minChapter?: number
  maxChapter: number
  windowSize: number
  topN: number
  sampleEvery: number
  shpFilter: RaceComputeInput['shpFilter']
  scoringMode: NonNullable<RaceComputeInput['scoringMode']>
  hysteresisMinRank: number
  copy?: RaceCopy
  raceFrames?: number
  endHoldFrames?: number
  theme?: AppearanceRaceSnapshot['theme']
}

function characterImageUrl(id: string): string {
  const ascii = id.normalize('NFD').replace(/\p{Diacritic}/gu, '')
  return `${process.env.SUPABASE_URL}/storage/v1/object/public/character-images/${encodeURIComponent(ascii)}.png`
}

async function imageExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD' })
    return res.ok
  } catch {
    return false
  }
}

/** Deterministic vivid color per character. */
function colorFor(id: string): string {
  const hue = Math.floor(hashId(id) * 360)
  const sat = 65 + Math.floor(hashId(id + '#') * 15) // 65–80%
  const light = 50 + Math.floor(hashId(id + '@') * 8) // 50–58%
  return `hsl(${hue}, ${sat}%, ${light}%)`
}

export function loadAppearanceRaceSnapshot(): Promise<AppearanceRaceSnapshot> {
  return loadRaceSnapshot({
    maxChapter: MAX_CHAPTER,
    windowSize: 30,
    topN: 10,
    // With a 30-chapter window, sampling every 15 gives 2 samples per window
    // — each sampled state holds ~340 ms on screen, which reads like a ticker.
    sampleEvery: 15,
    shpFilter: 'hide',
    scoringMode: 'window',
    hysteresisMinRank: 4,
  })
}

/** 2026 review: cumulative chapter appearances over every chapter released
 *  in 2026, Straw Hats included, one race step per chapter. */
export async function loadRace2026Snapshot(): Promise<AppearanceRaceSnapshot> {
  const { data, error } = await supabase
    .from('chapter')
    .select('number')
    .gte('date', '2026-01-01')
    .lt('date', '2027-01-01')
    .order('number', { ascending: true })
  if (error) throw new Error(`Failed to fetch chapters: ${error.message}`)
  if (!data?.length) throw new Error('No 2026 chapters found')
  const minChapter = data[0].number as number
  const maxChapter = data[data.length - 1].number as number
  return loadRaceSnapshot({
    minChapter,
    maxChapter,
    windowSize: 0,
    topN: 10,
    sampleEvery: 1,
    shpFilter: 'all',
    scoringMode: 'cumulative',
    hysteresisMinRank: 1,
    copy: {
      kicker: 'One Piece 2026',
      title: 'Who owned 2026?',
      subtitle: `most chapter appearances · Ch. ${minChapter}–${maxChapter}`,
      meta: `${data.length} chapters released in 2026`,
    },
    raceFrames: 390, // 13s
    endHoldFrames: 45, // 1.5s
    theme: 'sunny',
  })
}

async function loadRaceSnapshot(opts: RaceOptions): Promise<AppearanceRaceSnapshot> {
  const { minChapter = 1, maxChapter, windowSize, topN, sampleEvery } = opts

  const [charactersRes, arcsRes] = await Promise.all([
    supabase.from('character').select('id, name, chapter_list'),
    supabase
      .from('arc')
      .select('title, start_chapter, end_chapter')
      .order('start_chapter', { ascending: true }),
  ])

  if (charactersRes.error) {
    throw new Error(
      `Failed to fetch characters: ${charactersRes.error.message}`
    )
  }
  if (arcsRes.error) {
    throw new Error(`Failed to fetch arcs: ${arcsRes.error.message}`)
  }

  const rawCharactersAll = (charactersRes.data ?? []) as {
    id: string
    name: string | null
    chapter_list: number[] | null
  }[]

  // Clamp every chapter_list to the range. Characters with no remaining
  // appearances get dropped by computeRaceFrames' own filter.
  const rawCharacters = rawCharactersAll.map((c) => ({
    id: c.id,
    name: c.name,
    chapter_list:
      c.chapter_list?.filter((ch) => ch >= minChapter && ch <= maxChapter) ??
      null,
  }))

  const arcs: ArcRange[] = (arcsRes.data ?? [])
    .filter(
      (a): a is { title: string; start_chapter: number; end_chapter: number } =>
        typeof a.title === 'string' &&
        typeof a.start_chapter === 'number' &&
        typeof a.end_chapter === 'number'
    )
    .filter((a) => a.start_chapter <= maxChapter && a.end_chapter >= minChapter)
    .map((a) => ({
      title: a.title,
      startChapter: a.start_chapter,
      endChapter: Math.min(a.end_chapter, maxChapter),
    }))

  const result = computeRaceFrames({
    characters: rawCharacters,
    shpIds: STRAW_HAT_IDS,
    windowSize,
    topN,
    shpFilter: opts.shpFilter,
    scoringMode: opts.scoringMode,
    // Mild rank hysteresis to kill flicker between near-tied characters.
    hysteresisMargin: 0.5,
    hysteresisMinRank: opts.hysteresisMinRank,
  })

  const sampled: RaceFrame[] = []
  for (let i = 0; i < result.frames.length; i += sampleEvery) {
    sampled.push(result.frames[i])
  }
  // Always include the final chapter so the reel lands on the true endpoint.
  if (result.frames.length > 0) {
    const last = result.frames[result.frames.length - 1]
    if (sampled[sampled.length - 1]?.chapter !== last.chapter) {
      sampled.push(last)
    }
  }

  // Collect the set of characters that ever appear in any sampled frame so
  // we only resolve images for the ones the viewer will see.
  const seen = new Set<string>()
  for (const f of sampled) {
    for (const e of f.entries) seen.add(e.id)
  }
  const nameById = new Map<string, string>()
  for (const c of rawCharacters) {
    if (c.name) nameById.set(c.id, c.name)
  }

  // Resolve portrait URLs (HEAD-checked) for each character that appears.
  const characters: RaceCharacterInfo[] = await Promise.all(
    Array.from(seen).map(async (id) => {
      const url = characterImageUrl(id)
      const exists = await imageExists(url)
      return {
        id,
        name: nameById.get(id) ?? id,
        imageUrl: exists ? url : null,
        color: colorFor(id),
      }
    })
  )

  const frames: CompactRaceFrame[] = sampled.map((f) => ({
    chapter: f.chapter,
    entries: f.entries.map((e) => ({ id: e.id, score: e.score })),
  }))

  return {
    characters,
    frames,
    minChapter: result.minChapter,
    maxChapter: result.maxChapter,
    windowSize,
    topN,
    maxScore: result.maxScore,
    sampleEvery,
    arcs,
    copy: opts.copy,
    raceFrames: opts.raceFrames,
    endHoldFrames: opts.endHoldFrames,
    theme: opts.theme,
  }
}
