import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Watermark } from '../../components/Watermark'
import { imagePosition } from '../../lib/imagePosition'
import { SUNNY as C } from '../../lib/sunny'
import type { Comeback, Comebacks2026Snapshot } from './fetch'

export type Comebacks2026Props = { snapshot: Comebacks2026Snapshot | null } & Record<string, unknown>

const SANS = 'system-ui, -apple-system, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'

// Title beat, then rows reveal bottom-up so the longest absence lands last.
const INTRO = 30
const STAGGER = 30
const HOLD = 45

const LIST_TOP = 520
const ROW_H = 128
const ROW_GAP = 12

export function totalFramesFor(snapshot: Comebacks2026Snapshot | null): number {
  return INTRO + (snapshot?.comebacks.length ?? 8) * STAGGER + HOLD
}

function Row({ c, rank, enter }: { c: Comeback; rank: number; enter: number }) {
  const shown = Math.round(c.gap * Math.min(1, enter * 1.2))
  return (
    <div
      style={{
        position: 'absolute', left: 56, right: 56, height: ROW_H,
        top: LIST_TOP + (rank - 1) * (ROW_H + ROW_GAP),
        opacity: enter, transform: `translateX(${(1 - enter) * 120}px)`,
        background: rank === 1 ? '#fff' : C.card, borderRadius: 26,
        boxShadow: rank === 1 ? `0 0 0 4px ${C.accent}` : 'none',
        display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px',
      }}
    >
      <div style={{ fontFamily: MONO, fontSize: 44, fontWeight: 800, width: 44, textAlign: 'right', color: rank === 1 ? C.accent : C.rank }}>
        {rank}
      </div>
      <div style={{ width: 96, height: 96, borderRadius: 48, overflow: 'hidden', flexShrink: 0, background: C.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {c.imageUrl ? (
          <Img src={c.imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: imagePosition(c.id) }} />
        ) : (
          <span style={{ fontSize: 44, fontWeight: 800, color: C.accent }}>{c.name.charAt(0)}</span>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 38, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
        <div style={{ marginTop: 4, fontSize: 24, color: C.subtle, whiteSpace: 'nowrap' }}>
          Ch. {c.lastSeen}{c.lastArc ? ` · ${c.lastArc}` : ''} → Ch. {c.returnedIn}
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: MONO, fontVariantNumeric: 'tabular-nums', fontSize: 58, fontWeight: 800, lineHeight: 1, color: C.accent }}>{shown}</div>
        <div style={{ fontSize: 19, fontWeight: 700, color: C.subtle }}>chapters away</div>
      </div>
    </div>
  )
}

export function Comebacks2026({ snapshot }: Comebacks2026Props) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const rows = snapshot?.comebacks ?? []

  // Title starts centred, then rises to the header position.
  const rise = spring({ frame: frame - INTRO + 12, fps, config: { damping: 14, stiffness: 120 } })
  const titleTop = interpolate(rise, [0, 1], [760, 230])
  const titleIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } })

  return (
    <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: SANS }}>
      <div style={{ position: 'absolute', top: titleTop, left: 56, right: 56, textAlign: 'center', opacity: titleIn }}>
        <div style={{ color: C.accent, fontSize: 30, fontWeight: 800, letterSpacing: 7 }}>ONE PIECE {snapshot?.year}</div>
        <div style={{ marginTop: 10, fontSize: 92, fontWeight: 900, letterSpacing: -3, lineHeight: 1 }}>Long time no see</div>
        <div style={{ marginTop: 16, fontSize: 30, color: C.subtle }}>
          Longest absences that ended in {snapshot?.year} · thru Ch. {snapshot?.lastChapter}
        </div>
      </div>

      {rows.map((c, i) => {
        // Reveal from the last row up to #1.
        const order = rows.length - 1 - i
        const enter = spring({ frame: frame - INTRO - order * STAGGER, fps, config: { damping: 14, stiffness: 120 } })
        return <Row key={c.id} c={c} rank={i + 1} enter={enter} />
      })}

      <Watermark bottom={56} color={C.watermark} />
    </AbsoluteFill>
  )
}
