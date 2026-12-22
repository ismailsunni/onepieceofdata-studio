// Browser-side registry mirroring src/Root.tsx. Each entry tells the
// gallery which composition component to render, what canvas it expects,
// where its prebaked snapshot JSON lives, and how to derive the
// durationInFrames from that snapshot.
import type { ComponentType } from 'react'

import {
  TopBounties,
  totalFramesFor as topBountiesFrames,
  type TopBountiesProps,
} from '../../src/compositions/TopBounties/TopBounties'
import {
  BountyNoFruit,
  totalFramesFor as bountyNoFruitFrames,
} from '../../src/compositions/BountyNoFruit/BountyNoFruit'
import {
  LowestBounties,
  totalFramesFor as lowestBountiesFrames,
} from '../../src/compositions/LowestBounties/LowestBounties'
import {
  EastBlueWeakest,
  totalFrames as eastBlueWeakestFrames,
  type EastBlueWeakestProps,
} from '../../src/compositions/EastBlueWeakest/EastBlueWeakest'
import {
  TopSnubbed,
  totalFrames as topSnubbedFrames,
} from '../../src/compositions/TopSnubbed/TopSnubbed'
import { First100Chapters } from '../../src/compositions/First100Chapters/First100Chapters'
import { VanishedPreSkip } from '../../src/compositions/VanishedPreSkip/VanishedPreSkip'
import {
  Top100Wishlist,
  SLIDE_WIDTH,
  SLIDE_HEIGHT,
} from '../../src/compositions/Top100Wishlist/Top100Wishlist'
import { WorldCupOnePiece } from '../../src/compositions/WorldCupOnePiece/WorldCupOnePiece'
import { WorldCupBirthdays } from '../../src/compositions/WorldCupBirthdays/WorldCupBirthdays'
import {
  WorldCupBirthdaysReel,
  totalFramesFor as birthdaysReelFrames,
} from '../../src/compositions/WorldCupBirthdays/WorldCupBirthdaysReel'
import {
  AppearanceRace,
  RACE_WIDTH,
  RACE_HEIGHT,
  RACE_FPS,
  totalFramesFor as appearanceRaceFrames,
} from '../../src/compositions/AppearanceRace/AppearanceRace'
import type { AppearanceRaceSnapshot } from '../../src/compositions/AppearanceRace/fetch'
import {
  Wrapped2026,
  SLIDE_WIDTH as wrappedSlideWidth,
  SLIDE_HEIGHT as wrappedSlideHeight,
  WRAPPED_SLIDES,
} from '../../src/compositions/Year2026/Wrapped2026'
import {
  Compare2026,
  SLIDE_WIDTH as compareSlideWidth,
  SLIDE_HEIGHT as compareSlideHeight,
  COMPARE_SLIDES,
} from '../../src/compositions/Year2026/Compare2026'
import {
  RankListReel,
  totalFramesFor as rankListFrames,
} from '../../src/compositions/Year2026/RankListReel'
import {
  ArcWatch,
  SLIDE_WIDTH as arcWatchWidth,
  SLIDE_HEIGHT as arcWatchHeight,
} from '../../src/compositions/Year2026/ArcWatch'
import {
  Calendar2026,
  SLIDE_WIDTH as calendarWidth,
  SLIDE_HEIGHT as calendarHeight,
} from '../../src/compositions/Year2026/Calendar2026'
import type { RankListSnapshot } from '../../src/compositions/Year2026/fetch'
import {
  ArcLengthRanking,
  ARC_WIDTH,
  ARC_HEIGHT,
  ARC_FPS,
  totalFramesFor as arcLengthRankingFrames,
} from '../../src/compositions/ArcLengthRanking/ArcLengthRanking'
import type { ArcRankingSnapshot } from '../../src/compositions/ArcLengthRanking/fetch'
import {
  LivingConquerors,
  totalFramesFor as livingConquerorsFrames,
} from '../../src/compositions/LivingConquerors/LivingConquerors'
import { ConquerorsRoster } from '../../src/compositions/ConquerorsRoster/ConquerorsRoster'
import {
  OldestCharacters,
  totalFramesFor as oldestCharactersFrames,
} from '../../src/compositions/OldestCharacters/OldestCharacters'
import {
  OnePieceBirthdays,
  SLIDE_WIDTH as birthdaysSlideWidth,
  SLIDE_HEIGHT as birthdaysSlideHeight,
} from '../../src/compositions/OnePieceBirthdays/OnePieceBirthdays'
import {
  OneChapterWonders,
  totalFramesFor as oneChapterWondersFrames,
} from '../../src/compositions/OneChapterWonders/OneChapterWonders'
import {
  InheritedFruitsPart1,
  InheritedFruitsPart2,
  framesForPart as inheritedFruitsFrames,
} from '../../src/compositions/InheritedFruits/InheritedFruits'

const REEL_WIDTH = 1080
const REEL_HEIGHT = 1920
const REEL_FPS = 30

export type CompositionKind = 'reel' | 'carousel' | 'video'

export type PublishStatus = 'draft' | 'scheduled' | 'published'

export type Platform = 'instagram' | 'tiktok' | 'youtube' | 'x'

export interface Publication {
  platform: Platform
  url: string
  /** ISO date (YYYY-MM-DD) the piece went live, if known. */
  publishedAt?: string
}

export interface CompositionEntry {
  id: string
  kind: CompositionKind
  title: string
  description: string
  /** ISO date (YYYY-MM-DD) the composition was first created. */
  createdAt: string
  status: PublishStatus
  /** Where this piece is posted. Omitted while it's still a draft. */
  publication?: Publication
  tags?: string[]
  component: ComponentType<Record<string, unknown>>
  width: number
  height: number
  fps: number
  snapshotPath: string
  /** Frame shown before playback; pick one past any empty intro. */
  posterFrame?: number
  durationInFrames: (snapshot: Record<string, unknown>) => number
}

// `createdAt` is seeded from each composition's first git commit; `status` and
// `tags` are editorial. When a piece goes live, flip its status and add the
// publication, e.g.:
//
//   status: 'published',
//   publication: {
//     platform: 'instagram',
//     url: 'https://www.instagram.com/reel/XXXXXXXXXXX/',
//     publishedAt: '2026-06-01',
//   },
//
// Order in this array is irrelevant — COMPOSITIONS is sorted at the bottom of
// the file.
const ENTRIES: CompositionEntry[] = [
  {
    id: 'InheritedFruitsPart1',
    kind: 'reel',
    createdAt: '2026-07-30',
    status: 'draft',
    tags: ['devil fruits', 'ranking', 'lore'],
    title: 'Devil Fruits Eaten Twice — Part 1',
    description:
      'The first half of the Devil Fruits that outlived their first user — Rocks Pirates, Wano’s past and Thriller Bark passing their powers on.',
    component: InheritedFruitsPart1 as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/InheritedFruits.json',
    posterFrame: 30,
    durationInFrames: (snap) => {
      const fruits = (snap as { fruits?: unknown[] }).fruits ?? []
      return inheritedFruitsFrames(fruits.length, 1)
    },
  },
  {
    id: 'InheritedFruitsPart2',
    kind: 'reel',
    createdAt: '2026-07-30',
    status: 'draft',
    tags: ['devil fruits', 'ranking', 'lore'],
    title: 'Devil Fruits Eaten Twice — Part 2',
    description:
      'The heavy hitters: Carmel to Big Mom, Ace to Sabo, Whitebeard to Blackbeard, and 900 years from Joy Boy to Luffy.',
    component: InheritedFruitsPart2 as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/InheritedFruits.json',
    posterFrame: 30,
    durationInFrames: (snap) => {
      const fruits = (snap as { fruits?: unknown[] }).fruits ?? []
      return inheritedFruitsFrames(fruits.length, 2)
    },
  },
  {
    id: 'OneChapterWonders',
    kind: 'reel',
    createdAt: '2026-07-25',
    status: 'draft',
    tags: ['game', 'quiz', 'characters', 'arcs'],
    title: 'One-Chapter Wonders — New Game Playthrough',
    description:
      'A recorded round of One-Chapter Wonders, the newest game on the site: five characters who each appear in exactly one chapter of One Piece — Gyoru, Usopp’s mother Banchina, Vivi’s mother Titi, Law’s sister Lami and a Charlotte — guess-the-arc against a ticking timer, scoring 4/5.',
    component: OneChapterWonders as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/OneChapterWonders.json',
    posterFrame: 30,
    durationInFrames: (snap) => {
      const questions = (snap as { questions?: unknown[] }).questions ?? []
      return oneChapterWondersFrames(questions.length)
    },
  },
  {
    id: 'OnePieceBirthdays',
    kind: 'carousel',
    createdAt: '2026-07-23',
    status: 'draft',
    tags: ['anniversary', 'timeline', 'chapters', 'manga'],
    title: 'One Piece at 29 — Every Birthday Chapter',
    description:
      'A 29-year birthday log: the last chapter published by 22 July of every One Piece anniversary, grouped three years at a time with its chapter title and active arc.',
    component: OnePieceBirthdays as ComponentType<Record<string, unknown>>,
    width: birthdaysSlideWidth,
    height: birthdaysSlideHeight,
    fps: 1,
    snapshotPath: 'snapshots/OnePieceBirthdays.json',
    durationInFrames: (snap) => {
      const moments = (snap as { moments?: unknown[] }).moments ?? []
      return Math.ceil(moments.length / 3) + 2
    },
  },
  {
    id: 'WorldCupBirthdaysReel',
    kind: 'reel',
    createdAt: '2026-07-13',
    status: 'draft',
    tags: ['world-cup', 'football', 'birthdays', 'characters'],
    title: 'World Cup Birthday Twins (Reel)',
    description:
      'Animated reel: the 2026 World Cup semifinalists — Messi, Mbappé, Yamal and Kane — each revealed beside the One Piece character who shares their exact birthday, framed as a bracket.',
    component: WorldCupBirthdaysReel as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/WorldCupBirthdaysReel.json',
    posterFrame: 60,
    durationInFrames: (snap) => {
      const slides = (snap as { slides?: { kind: string }[] }).slides ?? []
      return birthdaysReelFrames(slides.filter((s) => s.kind === 'match').length)
    },
  },
  {
    id: 'WorldCupBirthdays',
    kind: 'carousel',
    createdAt: '2026-07-13',
    status: 'draft',
    tags: ['world-cup', 'football', 'birthdays', 'characters'],
    title: 'World Cup Icons × One Piece — Birthday Twins',
    description:
      'Four faces of the 2026 World Cup — Messi, Mbappé, Yamal and Kane — each paired with the One Piece character who shares their exact birthday.',
    component: WorldCupBirthdays as ComponentType<Record<string, unknown>>,
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
    fps: 1,
    snapshotPath: 'snapshots/WorldCupBirthdays.json',
    durationInFrames: (snap) => {
      const slides = (snap as { slides?: unknown[] }).slides ?? []
      return Math.max(slides.length, 1)
    },
  },
  {
    id: 'OldestCharacters',
    kind: 'reel',
    createdAt: '2026-07-11',
    status: 'draft',
    tags: ['characters', 'age', 'ranking'],
    title: 'The Oldest Characters',
    description:
      'The oldest characters in One Piece by canonical age, revealed bottom-up to Zunesha (1,000+ yrs) — with the 160-year-old giants and the Enies Lobby gate guardians collapsed into shared rows.',
    component: OldestCharacters as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/OldestCharacters.json',
    durationInFrames: (snap) => {
      const rows = (snap as { rows?: unknown[] }).rows ?? []
      return oldestCharactersFrames(rows.length)
    },
  },
  {
    id: 'BountyNoFruit',
    kind: 'reel',
    createdAt: '2026-06-18',
    status: 'draft',
    tags: ['bounties', 'devil-fruit', 'ranking'],
    title: 'Top Bounties — No Devil Fruit',
    description:
      'The 10 highest bounties among characters who never ate a Devil Fruit — raw skill only. Revealed bottom-up to Gol D. Roger, the highest bounty in history.',
    component: BountyNoFruit as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/BountyNoFruit.json',
    durationInFrames: (snap) => {
      const entries = (snap as { entries?: unknown[] }).entries ?? []
      return bountyNoFruitFrames(entries.length)
    },
  },
  {
    id: 'WorldCupOnePiece',
    kind: 'carousel',
    createdAt: '2026-06-09',
    status: 'published',
    publication: {
      platform: 'instagram',
      url: 'https://www.instagram.com/p/DZaEp0FlE0M/',
      publishedAt: '2026-06-10',
    },
    tags: ['world-cup', 'timeline', 'football', 'arcs'],
    title: 'One Piece × World Cup',
    description:
      'Every FIFA World Cup since the manga began (1998 → 2022), each paired with the arc the Straw Hats were sailing through when the world watched.',
    component: WorldCupOnePiece as ComponentType<Record<string, unknown>>,
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
    fps: 1,
    snapshotPath: 'snapshots/WorldCupOnePiece.json',
    durationInFrames: (snap) => {
      const slides = (snap as { slides?: unknown[] }).slides ?? []
      return Math.max(slides.length, 1)
    },
  },
  {
    id: 'LowestBounties',
    kind: 'reel',
    createdAt: '2026-06-03',
    status: 'draft',
    tags: ['bounties', 'pirates', 'ranking'],
    title: 'Lowest Bounties',
    description:
      'The 10 lowest confirmed bounties among pirates, revealed bottom-up so Chopper (฿1K) lands as the punchline. Ties broken by appearance count.',
    component: LowestBounties as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/LowestBounties.json',
    durationInFrames: (snap) => {
      const rows = (snap as { rows?: unknown[] }).rows ?? []
      return lowestBountiesFrames(rows.length)
    },
  },
  {
    id: 'ConquerorsRoster',
    kind: 'carousel',
    createdAt: '2026-07-04',
    status: 'draft',
    tags: ['haki', 'conquerors', 'factions', 'roster'],
    title: 'Every Conqueror’s Haki User',
    description:
      'All 30 confirmed wielders of Conqueror’s (Haoshoku) Haki, grouped by faction — Kings, Yonko, the World Government, the new generation of heirs, and the old-era legends.',
    component: ConquerorsRoster as ComponentType<Record<string, unknown>>,
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
    fps: 1,
    snapshotPath: 'snapshots/ConquerorsRoster.json',
    durationInFrames: (snap) => {
      const slides = (snap as { slides?: unknown[] }).slides ?? []
      return Math.max(slides.length, 1)
    },
  },
  {
    id: 'LivingConquerors',
    kind: 'reel',
    createdAt: '2026-07-04',
    status: 'draft',
    tags: ['haki', 'conquerors', 'bounties', 'ranking'],
    title: 'Living Conqueror’s Haki Users',
    description:
      'The still-living wielders of Conqueror’s (Haoshoku) Haki, ranked by bounty — from Shanks (₿4.05B) down. Confirmed users only, ties broken by appearance count.',
    component: LivingConquerors as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/LivingConquerors.json',
    durationInFrames: (snap) => {
      const rows = (snap as { rows?: unknown[] }).rows ?? []
      return livingConquerorsFrames(rows.length)
    },
  },
  {
    id: 'ArcLengthRanking',
    kind: 'reel',
    createdAt: '2026-05-29',
    status: 'published',
    publication: {
      platform: 'instagram',
      url: 'https://www.instagram.com/p/DY9PNUYREHr/',
      publishedAt: '2026-05-30',
    },
    tags: ['arcs', 'ranking', 'chapters'],
    title: 'Longest Arcs',
    description:
      'Every One Piece arc ranked by chapter count, revealed in story order — arcs that miss the top 10 get knocked off the board. Headlined by each arc’s main non-Straw-Hat character.',
    component: ArcLengthRanking as ComponentType<Record<string, unknown>>,
    width: ARC_WIDTH,
    height: ARC_HEIGHT,
    fps: ARC_FPS,
    snapshotPath: 'snapshots/ArcLengthRanking.json',
    durationInFrames: (snap) => {
      const inner = (snap as { snapshot?: ArcRankingSnapshot }).snapshot
      return arcLengthRankingFrames(inner ?? null)
    },
  },
  {
    id: 'AppearanceRace',
    kind: 'reel',
    createdAt: '2026-05-21',
    status: 'published',
    publication: {
      platform: 'instagram',
      url: 'https://www.instagram.com/p/DYopj1hxnaa/',
      publishedAt: '2026-05-22',
    },
    tags: ['appearances', 'pre-timeskip', 'bar-chart-race'],
    title: 'Appearance Race',
    description:
      'Who ran pre-timeskip One Piece besides the Straw Hats? Bar-chart race over the rolling 30-chapter window, Ch.1 → Marineford.',
    component: AppearanceRace as ComponentType<Record<string, unknown>>,
    width: RACE_WIDTH,
    height: RACE_HEIGHT,
    fps: RACE_FPS,
    snapshotPath: 'snapshots/AppearanceRace.json',
    durationInFrames: (snap) => {
      const inner = (snap as { snapshot?: AppearanceRaceSnapshot }).snapshot
      return appearanceRaceFrames(inner ?? null)
    },
  },
  {
    id: 'Wrapped2026',
    kind: 'carousel',
    createdAt: '2026-12-22',
    status: 'draft',
    tags: ['year-in-review', 'appearances', 'stats'],
    title: 'One Piece 2026 Wrapped',
    description:
      'The 2026 year in review: chapters, cast sizes, the Straw Hat report card, the non-crew spotlight, new debuts and the longest-awaited returns.',
    component: Wrapped2026 as ComponentType<Record<string, unknown>>,
    width: wrappedSlideWidth,
    height: wrappedSlideHeight,
    fps: 1,
    snapshotPath: 'snapshots/Wrapped2026.json',
    durationInFrames: () => WRAPPED_SLIDES,
  },
  {
    id: 'Compare2026',
    kind: 'carousel',
    createdAt: '2026-12-22',
    status: 'draft',
    tags: ['year-in-review', 'stats', 'trend'],
    title: 'How Did 2026 Stack Up?',
    description:
      'Chapters, characters, debuts and cast size per chapter in 2026, charted against every full year since 1998.',
    component: Compare2026 as ComponentType<Record<string, unknown>>,
    width: compareSlideWidth,
    height: compareSlideHeight,
    fps: 1,
    snapshotPath: 'snapshots/Compare2026.json',
    durationInFrames: () => COMPARE_SLIDES,
  },
  {
    id: 'Comebacks2026',
    kind: 'reel',
    createdAt: '2026-12-22',
    status: 'draft',
    tags: ['year-in-review', 'appearances', 'characters'],
    title: 'Long Time No See (2026)',
    description:
      'Characters who returned in 2026 after the longest time off the page, counted in chapters.',
    component: RankListReel as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/Comebacks2026.json',
    durationInFrames: (snap) => {
      const inner = (snap as { snapshot?: RankListSnapshot }).snapshot
      return rankListFrames(inner ?? null)
    },
  },
  {
    id: 'Missing2026',
    kind: 'reel',
    createdAt: '2026-12-22',
    status: 'draft',
    tags: ['year-in-review', 'appearances', 'characters'],
    title: 'Missing in 2026',
    description:
      'Regulars of 2025 who never appeared once in 2026, ranked by their 2025 chapter count.',
    component: RankListReel as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/Missing2026.json',
    durationInFrames: (snap) => {
      const inner = (snap as { snapshot?: RankListSnapshot }).snapshot
      return rankListFrames(inner ?? null)
    },
  },
  {
    id: 'ArcWatch',
    kind: 'carousel',
    createdAt: '2026-12-22',
    status: 'draft',
    tags: ['arcs', 'ranking', 'chapters'],
    title: 'Arc Watch: Elbaph',
    description:
      'The longest One Piece arcs by chapter count, and how close the ongoing arc is to climbing the ranking.',
    component: ArcWatch as ComponentType<Record<string, unknown>>,
    width: arcWatchWidth,
    height: arcWatchHeight,
    fps: 1,
    snapshotPath: 'snapshots/ArcWatch.json',
    durationInFrames: () => 1,
  },
  {
    id: 'Calendar2026',
    kind: 'carousel',
    createdAt: '2026-12-22',
    status: 'draft',
    tags: ['year-in-review', 'chapters', 'schedule'],
    title: 'The 2026 Calendar',
    description:
      'Every week of 2026: chapter or break, with the longest uninterrupted run.',
    component: Calendar2026 as ComponentType<Record<string, unknown>>,
    width: calendarWidth,
    height: calendarHeight,
    fps: 1,
    snapshotPath: 'snapshots/Calendar2026.json',
    durationInFrames: () => 1,
  },
  {
    id: 'Race2026',
    kind: 'reel',
    createdAt: '2026-12-22',
    status: 'draft',
    tags: ['appearances', 'year-in-review', 'bar-chart-race'],
    title: 'Who Owned 2026?',
    description:
      'One Piece 2026 in review: a bar-chart race of chapter appearances across every chapter released this year, Straw Hats included.',
    component: AppearanceRace as ComponentType<Record<string, unknown>>,
    width: RACE_WIDTH,
    height: RACE_HEIGHT,
    fps: RACE_FPS,
    snapshotPath: 'snapshots/Race2026.json',
    durationInFrames: (snap) => {
      const inner = (snap as { snapshot?: AppearanceRaceSnapshot }).snapshot
      return appearanceRaceFrames(inner ?? null)
    },
  },
  {
    id: 'VanishedPreSkip',
    kind: 'carousel',
    createdAt: '2026-05-20',
    status: 'draft',
    tags: ['characters', 'pre-timeskip', 'missing'],
    title: 'Vanished Pre-Skip',
    description: 'Characters last seen before the time skip — a who’s-still-missing carousel.',
    component: VanishedPreSkip as ComponentType<Record<string, unknown>>,
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
    fps: 1,
    snapshotPath: 'snapshots/VanishedPreSkip.json',
    durationInFrames: (snap) => {
      const slides = (snap as { slides?: unknown[] }).slides ?? []
      return Math.max(slides.length, 1)
    },
  },
  {
    id: 'First100Chapters',
    kind: 'carousel',
    createdAt: '2026-05-15',
    status: 'published',
    publication: {
      platform: 'instagram',
      url: 'https://www.instagram.com/p/DYY9PR0lNkK/',
      publishedAt: '2026-05-16',
    },
    tags: ['characters', 'east-blue', 'milestone'],
    title: 'First 100 Chapters',
    description: 'Carousel celebrating early-era characters at the 100-follower milestone.',
    component: First100Chapters as ComponentType<Record<string, unknown>>,
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
    fps: 1,
    snapshotPath: 'snapshots/First100Chapters.json',
    durationInFrames: (snap) => {
      const slides = (snap as { slides?: unknown[] }).slides ?? []
      return Math.max(slides.length, 1)
    },
  },
  {
    id: 'TopSnubbed',
    kind: 'reel',
    createdAt: '2026-05-04',
    status: 'draft',
    tags: ['characters', 'popularity', 'screen-time'],
    title: 'Top Snubbed',
    description: 'Characters with the biggest gap between popularity and screen time.',
    component: TopSnubbed as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/TopSnubbed.json',
    posterFrame: 30,
    durationInFrames: (snap) => {
      const rows = (snap as { rows?: unknown[] }).rows ?? []
      return topSnubbedFrames(rows.length)
    },
  },
  {
    id: 'Top100Wishlist',
    kind: 'carousel',
    createdAt: '2026-05-06',
    status: 'published',
    publication: {
      platform: 'instagram',
      url: 'https://www.instagram.com/p/DYCWfkEFOtN/',
      publishedAt: '2026-05-07',
    },
    tags: ['community', 'wishlist', 'ranking'],
    title: 'Top 100 Wishlist',
    description: 'Ranked data-driven snapshot of the community wishlist.',
    component: Top100Wishlist as ComponentType<Record<string, unknown>>,
    width: SLIDE_WIDTH,
    height: SLIDE_HEIGHT,
    fps: 1,
    snapshotPath: 'snapshots/Top100Wishlist.json',
    durationInFrames: (snap) => {
      const slides = (snap as { slides?: unknown[] }).slides ?? []
      return Math.max(slides.length, 1)
    },
  },
  {
    id: 'EastBlueWeakest',
    kind: 'reel',
    createdAt: '2026-05-01',
    status: 'published',
    publication: {
      platform: 'instagram',
      url: 'https://www.instagram.com/p/DX1q4bYTdAF/',
      publishedAt: '2026-05-02',
    },
    tags: ['power-levels', 'east-blue'],
    title: 'East Blue Weakest',
    description: "Sea-by-sea breakdown of the world's softest fighters.",
    component: EastBlueWeakest as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/EastBlueWeakest.json',
    posterFrame: 30,
    durationInFrames: (snap) => {
      const cards = (snap as EastBlueWeakestProps).cards ?? []
      return eastBlueWeakestFrames(cards.length)
    },
  },
  {
    id: 'TopBounties',
    kind: 'reel',
    createdAt: '2026-05-01',
    status: 'published',
    publication: {
      platform: 'instagram',
      url: 'https://www.instagram.com/p/DZKkcQPR_Jf/',
      publishedAt: '2026-06-04',
    },
    tags: ['bounties', 'ranking'],
    title: 'Top Bounties',
    description:
      'The 10 highest bounties, revealed bottom-up to Gol D. Roger — with the seven-way ฿3.0B tie collapsed into one rank.',
    component: TopBounties as ComponentType<Record<string, unknown>>,
    width: REEL_WIDTH,
    height: REEL_HEIGHT,
    fps: REEL_FPS,
    snapshotPath: 'snapshots/TopBounties.json',
    durationInFrames: (snap) => {
      const entries = (snap as { entries?: unknown[] }).entries ?? []
      return topBountiesFrames(entries.length)
    },
  },
]

const STATUS_ORDER: PublishStatus[] = ['published', 'scheduled', 'draft']

const sortDate = (c: CompositionEntry) => c.publication?.publishedAt ?? c.createdAt

// Published first, then scheduled, then drafts; newest-first within each group.
// ISO YYYY-MM-DD strings sort chronologically, and sort is stable.
export const COMPOSITIONS: CompositionEntry[] = [...ENTRIES].sort(
  (a, b) =>
    STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
    sortDate(b).localeCompare(sortDate(a))
)

// Silence "imported but only used as type-info" warnings for prop shapes we
// rely on indirectly via component generics.
export type { TopBountiesProps }
