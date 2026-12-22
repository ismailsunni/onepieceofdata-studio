import type { ReactNode } from 'react'
import { AbsoluteFill, Img, useCurrentFrame } from 'remotion'
import { SITE } from '../../components/Watermark'
import { imagePosition } from '../../lib/imagePosition'
import { SUNNY as C } from '../../lib/sunny'
import type { Wrapped2026Snapshot, YearCharacter } from './fetch'

export const SLIDE_WIDTH = 1080
export const SLIDE_HEIGHT = 1350
export const WRAPPED_SLIDES = 7

export type Wrapped2026Props = { snapshot: Wrapped2026Snapshot | null } & Record<string, unknown>

const SANS = 'system-ui, -apple-system, sans-serif'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'
const PAD = 72

function Portrait({ c, size }: { c: Pick<YearCharacter, 'id' | 'name' | 'imageUrl'>; size: number }) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: size / 2, overflow: 'hidden', flexShrink: 0,
        background: C.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 0 0 3px #fff, 0 6px 16px rgba(31,42,68,0.15)',
      }}
    >
      {c.imageUrl ? (
        <Img src={c.imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: imagePosition(c.id) }} />
      ) : (
        <span style={{ fontSize: size * 0.45, fontWeight: 800, color: C.accent }}>{c.name.charAt(0)}</span>
      )}
    </div>
  )
}

function Slide({ kicker, title, sub, children }: { kicker: string; title: ReactNode; sub?: string; children: ReactNode }) {
  return (
    <AbsoluteFill style={{ padding: `76px ${PAD}px 110px`, boxSizing: 'border-box' }}>
      <div style={{ color: C.accent, fontSize: 26, fontWeight: 800, letterSpacing: 6, textTransform: 'uppercase' }}>{kicker}</div>
      <div style={{ marginTop: 12, fontSize: 66, lineHeight: 1.02, fontWeight: 900, letterSpacing: -2 }}>{title}</div>
      {sub && <div style={{ marginTop: 14, fontSize: 27, lineHeight: 1.3, color: C.subtle }}>{sub}</div>}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: 36 }}>{children}</div>
    </AbsoluteFill>
  )
}

function Cover({ s }: { s: Wrapped2026Snapshot }) {
  const where = s.arcTitles.length === 1 ? `A year on ${s.arcTitles[0]}` : 'A year at sea'
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: PAD }}>
      <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: '50%', background: C.accentSoft, top: 225, left: 90 }} />
      <div style={{ zIndex: 1 }}>
        <div style={{ color: C.accent, fontSize: 30, fontWeight: 800, letterSpacing: 8 }}>ONE PIECE · {s.year}</div>
        <div style={{ fontSize: 150, lineHeight: 0.9, fontWeight: 900, letterSpacing: -6, marginTop: 30 }}>WRAPPED</div>
        <div style={{ width: 220, height: 10, borderRadius: 99, background: C.accent, margin: '44px auto' }} />
        <div style={{ fontSize: 50, fontWeight: 800 }}>{where}</div>
        <div style={{ marginTop: 18, fontSize: 32, color: C.subtle }}>
          Ch. {s.firstChapter}–{s.lastChapter} in numbers
        </div>
        <div style={{ marginTop: 60, fontSize: 25, letterSpacing: 4, fontWeight: 800, color: C.subtle }}>SWIPE →</div>
      </div>
    </AbsoluteFill>
  )
}

function Stat({ value, label, detail }: { value: string; label: string; detail?: string }) {
  return (
    <div style={{ background: C.card, borderRadius: 28, padding: '26px 30px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ fontFamily: MONO, fontSize: 84, fontWeight: 800, color: C.accent, lineHeight: 1 }}>{value}</div>
      <div style={{ marginTop: 10, fontSize: 30, fontWeight: 800 }}>{label}</div>
      {detail && <div style={{ marginTop: 6, fontSize: 23, lineHeight: 1.25, color: C.subtle }}>{detail}</div>}
    </div>
  )
}

function Numbers({ s }: { s: Wrapped2026Snapshot }) {
  return (
    <Slide kicker="By the numbers" title={`${s.year} at a glance`}>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 22 }}>
        <Stat value={String(s.chapterCount)} label="chapters" detail={`Ch. ${s.firstChapter} → ${s.lastChapter}`} />
        <Stat value={String(s.characterCount)} label="characters" detail="appeared on the page" />
        <Stat value={String(s.debuts.length)} label="new faces" detail="debuted this year" />
        <Stat value={String(s.arcTitles.length)} label={s.arcTitles.length === 1 ? 'arc' : 'arcs'} detail={s.arcTitles.join(' · ')} />
        <Stat value={String(s.busiest.cast)} label="biggest cast" detail={`Ch. ${s.busiest.chapter} “${s.busiest.title}”`} />
        <Stat value={String(s.quietest.cast)} label="smallest cast" detail={`Ch. ${s.quietest.chapter} “${s.quietest.title}”`} />
      </div>
    </Slide>
  )
}

function CountRow({ c, total, size, highlight }: { c: YearCharacter; total: number; size: number; highlight: boolean }) {
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 22 }}>
      <Portrait c={c} size={size} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: size * 0.4, fontWeight: 800 }}>{c.name}</div>
        <div style={{ marginTop: 6, height: 14, borderRadius: 99, background: C.rowBg }}>
          <div style={{ width: `${(c.count / total) * 100}%`, height: '100%', borderRadius: 99, background: highlight ? C.accent : C.teal }} />
        </div>
      </div>
      <div style={{ fontFamily: MONO, fontSize: size * 0.48, fontWeight: 800, width: size * 1.9, textAlign: 'right' }}>
        {c.count}
        <span style={{ fontSize: size * 0.26, color: C.subtle }}>/{total}</span>
      </div>
    </div>
  )
}

function StrawHats({ s }: { s: Wrapped2026Snapshot }) {
  return (
    <Slide kicker="Straw Hat report card" title="Who showed up?" sub={`Chapters each crew member appeared in, out of ${s.chapterCount}.`}>
      {s.strawHats.map((c, i) => (
        <CountRow key={c.id} c={c} total={s.chapterCount} size={64} highlight={i === 0} />
      ))}
    </Slide>
  )
}

function BeyondCrew({ s }: { s: Wrapped2026Snapshot }) {
  return (
    <Slide kicker="Beyond the crew" title="Stole the spotlight" sub="Most chapter appearances by anyone outside the Straw Hats.">
      {s.topOthers.map((c, i) => (
        <CountRow key={c.id} c={c} total={s.chapterCount} size={110} highlight={i === 0} />
      ))}
    </Slide>
  )
}

function NewFaces({ s }: { s: Wrapped2026Snapshot }) {
  return (
    <Slide kicker="New faces" title={`${s.debuts.length} debuts in ${s.year}`} sub="Characters whose first appearance came this year.">
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 22 }}>
        {s.debuts.map((c) => (
          <div key={c.id} style={{ background: C.card, borderRadius: 28, padding: 24, display: 'flex', alignItems: 'center', gap: 22 }}>
            <Portrait c={c} size={130} />
            <div>
              <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.1 }}>{c.name}</div>
              <div style={{ marginTop: 8, fontSize: 24, color: C.subtle }}>Debut Ch. {c.debut}</div>
              <div style={{ marginTop: 4, fontSize: 24, fontWeight: 700, color: C.accent }}>
                {c.count} {c.count === 1 ? 'chapter' : 'chapters'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Slide>
  )
}

function WelcomeBack({ s }: { s: Wrapped2026Snapshot }) {
  return (
    <Slide kicker="Welcome back" title="Long time no see" sub="Returns after the longest time off the page.">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22 }}>
        {s.comebacks.map((c) => (
          <div key={c.id} style={{ flex: 1, background: C.card, borderRadius: 28, padding: '0 30px', display: 'flex', alignItems: 'center', gap: 26 }}>
            <Portrait c={c} size={120} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 36, fontWeight: 800 }}>{c.name}</div>
              <div style={{ marginTop: 6, fontSize: 24, color: C.subtle }}>
                Ch. {c.lastSeen}{c.lastArc ? ` (${c.lastArc})` : ''} → Ch. {c.returnedIn}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: MONO, fontSize: 64, fontWeight: 800, color: C.accent, lineHeight: 1 }}>{c.gap}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: C.subtle }}>chapters away</div>
            </div>
          </div>
        ))}
      </div>
    </Slide>
  )
}

function Closer({ s }: { s: Wrapped2026Snapshot }) {
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: PAD }}>
      <div style={{ color: C.accent, fontSize: 30, fontWeight: 800, letterSpacing: 8 }}>YOUR TURN</div>
      <div style={{ marginTop: 28, fontSize: 104, lineHeight: 0.95, fontWeight: 900, letterSpacing: -4 }}>
        Who was your<br />character of {s.year}?
      </div>
      <div style={{ width: 220, height: 10, borderRadius: 99, background: C.accent, margin: '44px auto' }} />
      <div style={{ fontSize: 36, color: C.subtle }}>Tell us in the comments 👇</div>
    </AbsoluteFill>
  )
}

const SLIDES = [Cover, Numbers, StrawHats, BeyondCrew, NewFaces, WelcomeBack, Closer]

export function Wrapped2026({ snapshot }: Wrapped2026Props) {
  const frame = useCurrentFrame()
  const Content = SLIDES[frame]
  return (
    <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: SANS }}>
      {snapshot && Content && <Content s={snapshot} />}
      <div
        style={{
          position: 'absolute', bottom: 30, left: 40, right: 40, display: 'flex', justifyContent: 'space-between',
          fontSize: 19, fontWeight: 700, letterSpacing: 2.5, color: C.watermark,
        }}
      >
        <span>{SITE}</span>
        <span>data through Ch. {snapshot?.lastChapter} · {frame + 1} / {WRAPPED_SLIDES}</span>
      </div>
    </AbsoluteFill>
  )
}
