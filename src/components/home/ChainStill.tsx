/**
 * The chain drawn in SVG: what a visitor sees where the 3D scene does not run
 * (no GPU, software WebGL, low memory, Save-Data, reduced motion). Shown only under `html.nogl`.
 * Same picture as the LinkedIn banner: three lane streams meet in the genesis block, the chain recedes.
 */

const R = 0.866

/** Isometric cube centred on the top face's lower vertex (cx, cy), edge s. */
function Cube({ cx, cy, s, label, className }: { cx: number; cy: number; s: number; label?: string; className?: string }) {
  const w = s * R
  const top = `M${cx},${cy - s} L${cx + w},${cy - s / 2} L${cx},${cy} L${cx - w},${cy - s / 2}Z`
  const left = `M${cx - w},${cy - s / 2} L${cx},${cy} L${cx},${cy + s} L${cx - w},${cy + s / 2}Z`
  const right = `M${cx},${cy} L${cx + w},${cy - s / 2} L${cx + w},${cy + s / 2} L${cx},${cy + s}Z`
  return (
    <g className={className}>
      <path className="cs-l" d={left} />
      <path className="cs-r" d={right} />
      <path className="cs-t" d={top} />
      {label ? (
        <text x={cx + w / 2} y={cy + s / 4 + 4} textAnchor="middle" fontSize={Math.max(11, s * 0.2)}>{label}</text>
      ) : null}
    </g>
  )
}

/** Link from the right vertex of one cube to the left vertex of the next. */
const link = (a: { cx: number; cy: number; s: number }, b: { cx: number; cy: number; s: number }) =>
  `M${a.cx + a.s * R},${a.cy} L${b.cx - b.s * R},${b.cy}`

export function HeroStill() {
  const B = [
    { cx: 430, cy: 330, s: 112 },
    { cx: 655, cy: 252, s: 80 },
    { cx: 812, cy: 196, s: 60 },
    { cx: 928, cy: 156, s: 44 },
  ]
  const g = B[0]
  const into = `${g.cx - g.s * R},${g.cy}`
  return (
    <div className="still still-hero" aria-hidden="true">
      <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="cs-pool" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ff6a1f" stopOpacity="0.2" />
            <stop offset="0.35" stopColor="#ff6a1f" stopOpacity="0.09" />
            <stop offset="0.65" stopColor="#ff6a1f" stopOpacity="0.03" />
            <stop offset="1" stopColor="#ff6a1f" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx={g.cx} cy={g.cy + 20} rx="300" ry="230" fill="url(#cs-pool)" />
        <g className="cs-streams">
          <path className="cs-s cs-s1" d={`M-40,170 C120,170 230,300 ${into}`} />
          <path className="cs-s cs-s2" d={`M-40,330 C140,330 220,330 ${into}`} />
          <path className="cs-s cs-s3" d={`M-40,500 C120,500 230,360 ${into}`} />
        </g>
        <g className="cs-links">
          {B.slice(1).map((b, i) => <path key={i} d={link(B[i], b)} />)}
        </g>
        {B.map((b, i) => (
          <Cube key={i} {...b} label={i < 2 ? `#${i}` : undefined} className={i === 0 ? 'cs-b cs-gen' : `cs-b cs-far cs-f${i}`} />
        ))}
      </svg>
    </div>
  )
}

/** The chain beside the pinned project panels: the block whose project is open lights up. */
export function ChainStill({ count }: { count: number }) {
  // genesis + one block per project, on a rising diagonal that always spans the same width
  const step = 800 / Math.max(count, 1)
  const size = Math.min(68, step * 0.42)
  const B = Array.from({ length: count + 1 }, (_, i) => ({ cx: 100 + i * step, cy: 450 - i * (300 / Math.max(count, 1)), s: size }))
  return (
    <div className="still still-chain" aria-hidden="true">
      <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet">
        <g className="cs-links">
          {B.slice(1).map((b, i) => <path key={i} className="cs-ln" d={link(B[i], b)} />)}
        </g>
        {B.map((b, i) => (
          <Cube key={i} {...b} label={`#${i}`} className={i === 0 ? 'cs-b cs-gen' : 'cs-b cs-p'} />
        ))}
      </svg>
    </div>
  )
}
