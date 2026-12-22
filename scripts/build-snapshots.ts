/**
 * Generates JSON snapshots for each Remotion composition so the static
 * web/ gallery can hand them to <Player> at runtime without ever touching
 * Supabase from the browser.
 *
 * Run via `npm run web:snapshots` (loads .env automatically).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Remotion's `staticFile()` returns relative URLs like "/foo.csv", which
// works inside the Studio's dev server but explodes in Node — `fetch` has
// no base to resolve against. Wrap fetch so that root-relative paths read
// directly from the `public/` directory on disk.
const projectRoot = resolve(fileURLToPath(import.meta.url), '..', '..')
const publicDir = resolve(projectRoot, 'public')
const originalFetch = globalThis.fetch
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input.toString()
  if (url.startsWith('/') && !url.startsWith('//')) {
    const filePath = resolve(publicDir, url.replace(/^\/+/, ''))
    try {
      const body = await readFile(filePath)
      return new Response(body, { status: 200, statusText: 'OK' })
    } catch (err) {
      return new Response(String((err as Error).message), {
        status: 404,
        statusText: 'Not Found',
      })
    }
  }
  return originalFetch(input as never, init)
}) as typeof fetch

import { fetchTopBounties } from '../src/compositions/TopBounties/fetch'
import { fetchBountyNoFruit } from '../src/compositions/BountyNoFruit/fetch'
import { fetchLowestBounties } from '../src/compositions/LowestBounties/fetch'
import {
  fetchSeaCards,
  fetchLatestChapter,
} from '../src/compositions/EastBlueWeakest/fetch'
import { loadSnubbedSnapshot } from '../src/compositions/TopSnubbed/fetch'
import { loadFirst100Snapshot } from '../src/compositions/First100Chapters/fetch'
import { loadVanishedSnapshot } from '../src/compositions/VanishedPreSkip/fetch'
import { loadWishlistSnapshot } from '../src/compositions/Top100Wishlist/fetch'
import {
  loadCompare2026Snapshot,
  loadComebacks2026Snapshot,
  loadMissing2026Snapshot,
  loadArcWatchSnapshot,
  loadCalendar2026Snapshot,
  loadWrapped2026Snapshot,
} from '../src/compositions/Year2026/fetch'
import {
  loadAppearanceRaceSnapshot,
  loadRace2026Snapshot,
} from '../src/compositions/AppearanceRace/fetch'
import { loadArcRankingSnapshot } from '../src/compositions/ArcLengthRanking/fetch'
import { loadWorldCupSnapshot } from '../src/compositions/WorldCupOnePiece/fetch'
import { loadBirthdaysSnapshot } from '../src/compositions/WorldCupBirthdays/fetch'
import {
  fetchLivingConquerors,
  fetchLatestChapter as fetchLivingConquerorsChapter,
} from '../src/compositions/LivingConquerors/fetch'
import { loadConquerorsRosterSnapshot } from '../src/compositions/ConquerorsRoster/fetch'
import { fetchOldestCharacters } from '../src/compositions/OldestCharacters/fetch'
import { loadOnePieceBirthdaysSnapshot } from '../src/compositions/OnePieceBirthdays/fetch'
import { loadOneChapterWondersSnapshot } from '../src/compositions/OneChapterWonders/fetch'
import { loadInheritedFruitsSnapshot } from '../src/compositions/InheritedFruits/fetch'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(here, '..', 'web', 'public', 'snapshots')

interface SnapshotEnvelope {
  ok: boolean
  builtAt: string
  data?: unknown
  error?: string
}

async function writeEnvelope(id: string, envelope: SnapshotEnvelope) {
  await mkdir(outDir, { recursive: true })
  const file = resolve(outDir, `${id}.json`)
  await writeFile(file, JSON.stringify(envelope, null, 2), 'utf8')
  const marker = envelope.ok ? '✓' : '✗'
  console.log(`${marker} ${id} → ${file}`)
}

async function main() {
  const tasks: { id: string; run: () => Promise<unknown> }[] = [
    {
      id: 'TopBounties',
      run: async () => ({ entries: await fetchTopBounties(10) }),
    },
    {
      id: 'BountyNoFruit',
      run: async () => ({ entries: await fetchBountyNoFruit(10) }),
    },
    {
      id: 'LowestBounties',
      run: async () => ({ rows: await fetchLowestBounties(10) }),
    },
    {
      id: 'EastBlueWeakest',
      run: async () => {
        const [cards, latestChapter] = await Promise.all([
          fetchSeaCards(),
          fetchLatestChapter(),
        ])
        return { cards, latestChapter }
      },
    },
    {
      id: 'TopSnubbed',
      run: async () => {
        const { rows, throughChapter } = await loadSnubbedSnapshot(5)
        return { rows, latestChapter: throughChapter }
      },
    },
    {
      id: 'First100Chapters',
      run: async () => loadFirst100Snapshot(),
    },
    {
      id: 'VanishedPreSkip',
      run: async () => loadVanishedSnapshot(),
    },
    {
      id: 'Top100Wishlist',
      run: async () => loadWishlistSnapshot(),
    },
    {
      id: 'AppearanceRace',
      run: async () => ({ snapshot: await loadAppearanceRaceSnapshot() }),
    },
    {
      id: 'Race2026',
      run: async () => ({ snapshot: await loadRace2026Snapshot() }),
    },
    {
      id: 'Wrapped2026',
      run: async () => ({ snapshot: await loadWrapped2026Snapshot() }),
    },
    {
      id: 'Compare2026',
      run: async () => ({ snapshot: await loadCompare2026Snapshot() }),
    },
    {
      id: 'Comebacks2026',
      run: async () => ({ snapshot: await loadComebacks2026Snapshot() }),
    },
    {
      id: 'Missing2026',
      run: async () => ({ snapshot: await loadMissing2026Snapshot() }),
    },
    {
      id: 'ArcWatch',
      run: async () => ({ snapshot: await loadArcWatchSnapshot() }),
    },
    {
      id: 'Calendar2026',
      run: async () => ({ snapshot: await loadCalendar2026Snapshot() }),
    },
    {
      id: 'ArcLengthRanking',
      run: async () => ({ snapshot: await loadArcRankingSnapshot() }),
    },
    {
      id: 'WorldCupOnePiece',
      run: async () => loadWorldCupSnapshot(),
    },
    {
      id: 'WorldCupBirthdays',
      run: async () => loadBirthdaysSnapshot(),
    },
    {
      id: 'WorldCupBirthdaysReel',
      run: async () => loadBirthdaysSnapshot(),
    },
    {
      id: 'LivingConquerors',
      run: async () => {
        const [rows, latestChapter] = await Promise.all([
          fetchLivingConquerors(10),
          fetchLivingConquerorsChapter(),
        ])
        return { rows, latestChapter }
      },
    },
    {
      id: 'ConquerorsRoster',
      run: async () => loadConquerorsRosterSnapshot(),
    },
    {
      id: 'OldestCharacters',
      run: async () => ({ rows: await fetchOldestCharacters(10) }),
    },
    {
      id: 'OnePieceBirthdays',
      run: async () => loadOnePieceBirthdaysSnapshot(),
    },
    {
      id: 'OneChapterWonders',
      run: async () => loadOneChapterWondersSnapshot(),
    },
    {
      id: 'InheritedFruits',
      run: async () => loadInheritedFruitsSnapshot(),
    },
  ]

  // Optional id filter: `npm run web:snapshots -- OneChapterWonders`.
  const only = new Set(process.argv.slice(2))
  const selected = only.size ? tasks.filter((t) => only.has(t.id)) : tasks

  const builtAt = new Date().toISOString()
  const failures: string[] = []
  for (const t of selected) {
    try {
      const data = await t.run()
      await writeEnvelope(t.id, { ok: true, builtAt, data })
    } catch (err) {
      const message = (err as Error).message ?? String(err)
      console.error(`  ${t.id} failed: ${message}`)
      await writeEnvelope(t.id, { ok: false, builtAt, error: message })
      failures.push(t.id)
    }
  }

  if (failures.length) {
    console.error(
      `\n${failures.length} of ${selected.length} snapshot(s) failed: ${failures.join(', ')}`
    )
    console.error(
      'Continuing so the deploy can still publish the remaining reels.'
    )
    // Optional strict mode: set BUILD_SNAPSHOTS_STRICT=1 to fail the build
    // hard on any individual failure (e.g. for a release pipeline).
    if (process.env.BUILD_SNAPSHOTS_STRICT === '1') {
      process.exit(1)
    }
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
