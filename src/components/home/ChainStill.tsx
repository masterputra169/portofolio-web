import type { CSSProperties } from 'react'
import type { ProjectCard } from '@/content/types'

/**
 * The chain drawn in SVG: what a visitor sees where the 3D scene does not run
 * (no GPU, software WebGL, low memory, Save-Data, reduced motion). Shown only under `html.nogl`.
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

/**
 * The hero where the 3D scene does not run: a still rendered from that same scene (CSS loads it only under
 * html.nogl). It waits dimmed while the genesis block is mined and lights up when the hash is found.
 */
export function HeroStill() {
  return <div className="still still-hero" aria-hidden="true" />
}

/** The chain beside the pinned project panels: the block whose project is open lights up. */
export function ChainStill({ projects }: { projects: ProjectCard[] }) {
  const count = projects.length
  // genesis + one block per project, on a rising diagonal that always spans the same width
  const step = 800 / Math.max(count, 1)
  const size = Math.min(68, step * 0.42)
  const B = Array.from({ length: count + 1 }, (_, i) => ({ cx: 100 + i * step, cy: 450 - i * (300 / Math.max(count, 1)), s: size }))
  return (
    <div className="still still-chain" aria-hidden="true">
      {/* the project's own picture, where the 3D scene would project it. ChainSection loads a picture when its
          panel is one step away: ten of them stacked in one spot would otherwise all load with the page. */}
      <div className="cs-shots">
        {projects.map((p) => (
          <div key={p.slug} className="cs-shot" data-src={p.cover?.src} style={{ '--ar': p.cover ? p.cover.width / p.cover.height : 1 } as CSSProperties} />
        ))}
      </div>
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
