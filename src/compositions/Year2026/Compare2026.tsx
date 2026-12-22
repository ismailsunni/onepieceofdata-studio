import { AbsoluteFill, useCurrentFrame } from 'remotion'
import { SITE } from '../../components/Watermark'
import { SUNNY as C } from '../../lib/sunny'
import type { Compare2026Snapshot, YearStat } from './fetch'

export const SLIDE_WIDTH = 1080
export const SLIDE_HEIGHT = 1350
export const COMPARE_SLIDES = 6

export type Compare2026Props = { snapshot: Compare2026Snapshot | null } & Record<string, unknown>

const SANS = 'system-ui, -apple-system, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'
const PAD = 72
// Validated against the cream surface: both ≥ 3:1, CVD-separable.
const BAR = '#64728A'
const BAR_HI = '#E8434E'

interface Metric {
  key: keyof Omit<YearStat, 'year'>
  label: string
  noun: string
  low: string
  high: string
  decimals: number
}

const METRICS: Metric[] = [
  { key: 'chapters', label: 'Chapters released', noun: 'chapters', low: 'fewest', high: 'most', decimals: 0 },
  { key: 'characters', label: 'Characters on the page', noun: 'characters', low: 'fewest', high: 'most', decimals: 0 },
  { key: 'debuts', label: 'New characters', noun: 'debuts', low: 'fewest', high: 'most', decimals: 0 },
  { key: 'avgCast', label: 'Cast per chapter', noun: 'cast per chapter', low: 'smallest', high: 'biggest', decimals: 1 },
]

const ordinal = (n: number) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th')
const fmt = (v: number, d: number) => v.toFixed(d)

function analyse(s: Compare2026Snapshot, m: Metric) {
  const values = s.years.map((y) => y[m.key])
  const current = s.years.find((y) => y.year === s.year)![m.key]
  const past = s.years.filter((y) => y.year !== s.year).map((y) => y[m.key])
  const avg = past.reduce((a, b) => a + b, 0) / past.length
  const below = current <= avg
  const rank = 1 + values.filter((v) => (below ? v < current : v > current)).length
  const tied = values.filter((v) => v === current).length > 1
  const word = below ? m.low : m.high
  const delta = ((current - avg) / avg) * 100
  const headline =
    Math.abs(delta) < 5
      ? 'Right on average'
      : rank === 1
      ? `${word[0].toUpperCase()}${word.slice(1)} ${m.noun} ever${tied ? ' (tied)' : ''}`
      : `${ordinal(rank)}-${word} ${m.noun}${tied ? ' (tied)' : ''}`
  return { current, avg, rank, headline, delta }
}

function Chart({ s, m, avg }: { s: Compare2026Snapshot; m: Metric; avg: number }) {
  const W = SLIDE_WIDTH - PAD * 2
  const H = 680
  const AXIS = 44
  const TOP = 50
  const gap = 4
  const bw = (W - gap * (s.years.length - 1)) / s.years.length
  const max = Math.max(...s.years.map((y) => y[m.key]))
  const yOf = (v: number) => TOP + (H - AXIS - TOP) * (1 - v / max)
  const base = H - AXIS
  const maxYear = s.years.find((y) => y[m.key] === max)!.year
  const ticks = s.years.filter((y) => (y.year - 1998) % 5 === 0 && s.year - y.year > 3 || y.year === s.year)

  return (
    <svg width={W} height={H} style={{ overflow: 'visible' }}>
      {s.years.map((y, i) => {
        const v = y[m.key]
        const x = i * (bw + gap)
        const top = yOf(v)
        const r = Math.min(4, base - top)
        const hi = y.year === s.year
        return (
          <g key={y.year}>
            <path
              d={`M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${base} Z`}
              fill={hi ? BAR_HI : BAR}
              opacity={hi ? 1 : 0.55}
            />
            {y.year === maxYear && !hi && (
              <text x={x + bw / 2} y={top - 12} textAnchor="middle" fontFamily={MONO} fontSize={24} fontWeight={800} fill={C.text}>
                {fmt(v, m.decimals)}
                <tspan fontSize={20} fontWeight={600} fill={C.subtle}> ({y.year})</tspan>
              </text>
            )}
          </g>
        )
      })}
      <line x1={0} x2={W} y1={yOf(avg)} y2={yOf(avg)} stroke={C.text} strokeWidth={2} strokeDasharray="8 6" />
      <text x={0} y={yOf(avg) - 10} fontSize={22} fontWeight={700} fill={C.text}>
        avg {fmt(avg, 1)}
      </text>
      <line x1={0} x2={W} y1={base} y2={base} stroke={C.subtle} strokeWidth={2} />
      {ticks.map((y) => {
        const i = s.years.indexOf(y)
        const hi = y.year === s.year
        return (
          <text key={y.year} x={i * (bw + gap) + bw / 2} y={base + 34} textAnchor={hi ? 'end' : 'middle'} dx={hi ? bw / 2 : 0}
            fontSize={22} fontWeight={hi ? 800 : 600} fill={hi ? BAR_HI : C.subtle}>
            {y.year}
          </text>
        )
      })}
    </svg>
  )
}

function MetricSlide({ s, m }: { s: Compare2026Snapshot; m: Metric }) {
  const a = analyse(s, m)
  const first = s.years[0].year
  return (
    <AbsoluteFill style={{ padding: `76px ${PAD}px 110px`, boxSizing: 'border-box' }}>
      <div style={{ color: C.accent, fontSize: 26, fontWeight: 800, letterSpacing: 6, textTransform: 'uppercase' }}>{m.label}</div>
      <div style={{ marginTop: 12, fontSize: 64, lineHeight: 1.02, fontWeight: 900, letterSpacing: -2 }}>{a.headline}</div>
      <div style={{ marginTop: 10, fontSize: 25, color: C.subtle }}>
        {s.year} ranked against {s.years.length} full years ({first}–{s.year})
      </div>
      <div style={{ marginTop: 34, display: 'flex', alignItems: 'flex-end', gap: 30 }}>
        <div style={{ fontFamily: MONO, fontSize: 120, fontWeight: 800, lineHeight: 0.9, color: BAR_HI }}>{fmt(a.current, m.decimals)}</div>
        <div style={{ paddingBottom: 6 }}>
          <div style={{ fontSize: 30, fontWeight: 800 }}>
            {a.delta >= 0 ? '+' : '−'}{Math.abs(Math.round(a.delta))}% vs average
          </div>
          <div style={{ marginTop: 4, fontSize: 24, color: C.subtle }}>
            avg {fmt(a.avg, 1)} per year, {first}–{s.year - 1}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 'auto' }}>
        <Chart s={s} m={m} avg={a.avg} />
      </div>
    </AbsoluteFill>
  )
}

function Cover({ s }: { s: Compare2026Snapshot }) {
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: PAD }}>
      <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: '50%', background: C.accentSoft, top: 225, left: 90 }} />
      <div style={{ zIndex: 1 }}>
        <div style={{ color: C.accent, fontSize: 30, fontWeight: 800, letterSpacing: 8 }}>ONE PIECE · {s.year}</div>
        <div style={{ fontSize: 112, lineHeight: 0.95, fontWeight: 900, letterSpacing: -4, marginTop: 30 }}>
          How did {s.year}<br />stack up?
        </div>
        <div style={{ width: 220, height: 10, borderRadius: 99, background: C.accent, margin: '44px auto' }} />
        <div style={{ fontSize: 38, fontWeight: 700 }}>
          {s.year} vs every year since {s.years[0].year}
        </div>
        <div style={{ marginTop: 60, fontSize: 25, letterSpacing: 4, fontWeight: 800, color: C.subtle }}>SWIPE →</div>
      </div>
    </AbsoluteFill>
  )
}

function Summary({ s }: { s: Compare2026Snapshot }) {
  const cell = { padding: '26px 0', borderBottom: `2px solid ${C.rowBg}` }
  return (
    <AbsoluteFill style={{ padding: `76px ${PAD}px 110px`, boxSizing: 'border-box' }}>
      <div style={{ color: C.accent, fontSize: 26, fontWeight: 800, letterSpacing: 6 }}>THE VERDICT</div>
      <div style={{ marginTop: 12, fontSize: 64, lineHeight: 1.02, fontWeight: 900, letterSpacing: -2 }}>
        {s.year} vs the average year
      </div>
      <div style={{ marginTop: 40, display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', alignItems: 'end', fontSize: 30 }}>
        {['', String(s.year), 'Average'].map((h, i) => (
          <div key={i} style={{ ...cell, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: i === 1 ? BAR_HI : C.subtle, textAlign: i ? 'right' : 'left' }}>
            {h.toUpperCase()}
          </div>
        ))}
        {METRICS.map((m) => {
          const a = analyse(s, m)
          return [
            <div key={m.key + 'l'} style={cell}>
              <div style={{ fontWeight: 800 }}>{m.label}</div>
              <div style={{ marginTop: 4, fontSize: 22, color: C.subtle }}>{a.headline}</div>
            </div>,
            <div key={m.key + 'v'} style={{ ...cell, fontFamily: MONO, fontSize: 48, fontWeight: 800, color: BAR_HI, textAlign: 'right' }}>
              {fmt(a.current, m.decimals)}
            </div>,
            <div key={m.key + 'a'} style={{ ...cell, fontFamily: MONO, fontSize: 40, fontWeight: 700, textAlign: 'right' }}>
              {fmt(a.avg, 1)}
            </div>,
          ]
        })}
      </div>
      <div style={{ marginTop: 'auto', fontSize: 34, lineHeight: 1.3, fontWeight: 700, textAlign: 'center' }}>
        Slow year, or the calm before the storm?
        <div style={{ marginTop: 8, fontSize: 28, fontWeight: 500, color: C.subtle }}>Tell us in the comments 👇</div>
      </div>
    </AbsoluteFill>
  )
}

export function Compare2026({ snapshot: s }: Compare2026Props) {
  const frame = useCurrentFrame()
  const content = !s ? null : frame === 0 ? <Cover s={s} /> : frame <= METRICS.length ? <MetricSlide s={s} m={METRICS[frame - 1]} /> : <Summary s={s} />
  return (
    <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: SANS }}>
      {content}
      <div
        style={{
          position: 'absolute', bottom: 30, left: 40, right: 40, display: 'flex', justifyContent: 'space-between',
          fontSize: 19, fontWeight: 700, letterSpacing: 2.5, color: C.watermark,
        }}
      >
        <span>{SITE}</span>
        <span>data through Ch. {s?.lastChapter} · {frame + 1} / {COMPARE_SLIDES}</span>
      </div>
    </AbsoluteFill>
  )
}
