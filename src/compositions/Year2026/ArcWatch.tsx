import { AbsoluteFill } from 'remotion'
import { SITE } from '../../components/Watermark'
import { SUNNY as C } from '../../lib/sunny'
import type { ArcWatchSnapshot } from './fetch'

export const SLIDE_WIDTH = 1080
export const SLIDE_HEIGHT = 1350

export type ArcWatchProps = { snapshot: ArcWatchSnapshot | null } & Record<string, unknown>

const SANS = 'system-ui, -apple-system, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'
const PAD = 72
const BAR = '#64728A'
const BAR_HI = '#E8434E'

const ordinal = (n: number) => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th')

export function ArcWatch({ snapshot: s }: ArcWatchProps) {
  if (!s) return <AbsoluteFill style={{ background: C.bg }} />
  const rank = s.arcs.findIndex((a) => a.title === s.current) + 1
  const current = s.arcs[rank - 1]
  const target = rank > 1 ? s.arcs[rank - 2] : null
  const need = target ? target.chapters - current.chapters + 1 : 0
  const max = s.arcs[0].chapters

  return (
    <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: SANS, padding: `76px ${PAD}px 110px`, boxSizing: 'border-box' }}>
      <div style={{ color: C.accent, fontSize: 26, fontWeight: 800, letterSpacing: 6 }}>ARC WATCH</div>
      <div style={{ marginTop: 12, fontSize: 70, lineHeight: 1.02, fontWeight: 900, letterSpacing: -2 }}>
        {target ? (
          <>
            {s.current} is {need} {need === 1 ? 'chapter' : 'chapters'}
            <br />
            from <span style={{ color: BAR_HI }}>#{rank - 1}</span>
          </>
        ) : (
          <>{s.current} is the longest arc ever</>
        )}
      </div>
      <div style={{ marginTop: 16, fontSize: 27, lineHeight: 1.35, color: C.subtle }}>
        Longest One Piece arcs by chapter count. {s.current} is still going
        (Ch. {current.start}–{s.lastChapter}){target ? ` and sits ${ordinal(rank)}, ${need - 1} behind ${target.title}.` : '.'}
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18, marginTop: 20 }}>
        {s.arcs.map((a, i) => {
          const hi = a.title === s.current
          return (
            <div key={a.title}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, fontSize: 28, fontWeight: hi ? 900 : 700 }}>
                <span style={{ fontFamily: MONO, width: 40, color: hi ? BAR_HI : C.subtle }}>{i + 1}</span>
                <span style={{ color: hi ? BAR_HI : C.text }}>{a.title}</span>
                <span style={{ marginLeft: 'auto', fontFamily: MONO, fontWeight: 800 }}>{a.chapters}</span>
              </div>
              <div style={{ position: 'relative', marginTop: 8, marginLeft: 54, height: 30 }}>
                {hi && target && (
                  // Ghost segment: what it takes to pass the arc above.
                  <div
                    style={{
                      position: 'absolute', top: 0, bottom: 0, left: 0,
                      width: `${((target.chapters + 1) / max) * 100}%`,
                      border: `3px dashed ${BAR_HI}`, borderRadius: 8, boxSizing: 'border-box',
                    }}
                  />
                )}
                <div
                  style={{
                    position: 'absolute', top: 0, bottom: 0, left: 0, width: `${(a.chapters / max) * 100}%`,
                    background: hi ? BAR_HI : BAR, opacity: hi ? 1 : 0.55, borderRadius: '0 8px 8px 0',
                  }}
                />
                {hi && target && (
                  <div
                    style={{
                      position: 'absolute', top: 0, bottom: 0, left: `calc(${((target.chapters + 1) / max) * 100}% + 14px)`,
                      display: 'flex', alignItems: 'center', fontSize: 24, fontWeight: 800, color: BAR_HI, whiteSpace: 'nowrap',
                    }}
                  >
                    +{need} to pass {target.title}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div
        style={{
          position: 'absolute', bottom: 30, left: 40, right: 40, display: 'flex', justifyContent: 'space-between',
          fontSize: 19, fontWeight: 700, letterSpacing: 2.5, color: C.watermark,
        }}
      >
        <span>{SITE}</span>
        <span>data through Ch. {s.lastChapter}</span>
      </div>
    </AbsoluteFill>
  )
}
