import { AbsoluteFill } from 'remotion'
import { SITE } from '../../components/Watermark'
import { SUNNY as C } from '../../lib/sunny'
import type { Calendar2026Snapshot, CalendarWeek } from './fetch'

export const SLIDE_WIDTH = 1080
export const SLIDE_HEIGHT = 1350

export type Calendar2026Props = { snapshot: Calendar2026Snapshot | null } & Record<string, unknown>

const SANS = 'system-ui, -apple-system, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'
const PAD = 72
const HI = '#E8434E'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function stats(weeks: CalendarWeek[]) {
  const first = weeks.findIndex((w) => w.chapter !== null)
  const last = weeks.length - 1 - [...weeks].reverse().findIndex((w) => w.chapter !== null)
  const span = weeks.slice(first, last + 1)
  let streak = 0
  let run = 0
  for (const w of span) {
    run = w.chapter !== null ? run + 1 : 0
    streak = Math.max(streak, run)
  }
  return { chapters: span.filter((w) => w.chapter !== null).length, breaks: span.filter((w) => w.chapter === null).length, streak, last }
}

function Cell({ w, future }: { w: CalendarWeek; future: boolean }) {
  const on = w.chapter !== null
  return (
    <div
      style={{
        flex: 1, height: 64, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: on ? HI : future ? 'transparent' : C.card,
        border: on ? 'none' : future ? `2px dotted ${C.rowBg}` : `2px dashed rgba(122,92,74,0.35)`,
        fontFamily: MONO, fontSize: 26, fontWeight: 800, color: on ? '#fff' : C.subtle,
      }}
    >
      {on ? w.chapter : future ? '' : '·'}
    </div>
  )
}

export function Calendar2026({ snapshot: s }: Calendar2026Props) {
  if (!s) return <AbsoluteFill style={{ background: C.bg }} />
  const st = stats(s.weeks)
  const byMonth = MONTHS.map((_, m) => s.weeks.map((w, i) => ({ w, i })).filter(({ w }) => Number(w.monday.slice(5, 7)) === m + 1))

  return (
    <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: SANS, padding: `70px ${PAD}px 100px`, boxSizing: 'border-box' }}>
      <div style={{ color: C.accent, fontSize: 26, fontWeight: 800, letterSpacing: 6 }}>ONE PIECE · {s.year} CALENDAR</div>
      <div style={{ marginTop: 12, fontSize: 64, lineHeight: 1.02, fontWeight: 900, letterSpacing: -2 }}>
        {st.chapters} chapters, {st.breaks} breaks
      </div>
      <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.35, color: C.subtle }}>
        Every week of {s.year}: <b style={{ color: HI }}>chapter</b> or break. Longest run without a break: {st.streak} weeks.
      </div>

      <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {byMonth.map((weeks, m) => (
          <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 70, fontSize: 24, fontWeight: 800, color: C.subtle }}>{MONTHS[m]}</div>
            {weeks.map(({ w, i }) => (
              <Cell key={w.monday} w={w} future={i > st.last} />
            ))}
            {/* Pad 4-week months so cells line up across rows. */}
            {Array.from({ length: 5 - weeks.length }, (_, k) => (
              <div key={k} style={{ flex: 1 }} />
            ))}
          </div>
        ))}
      </div>

      <div
        style={{
          position: 'absolute', bottom: 30, left: 40, right: 40, display: 'flex', justifyContent: 'space-between',
          fontSize: 19, fontWeight: 700, letterSpacing: 2.5, color: C.watermark,
        }}
      >
        <span>{SITE}</span>
        <span>weeks start Monday · data through Ch. {s.lastChapter}</span>
      </div>
    </AbsoluteFill>
  )
}
