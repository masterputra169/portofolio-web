'use client'

import { useEffect } from 'react'
import { countUp } from './countUp'

const HEX = '0123456789abcdef'

/**
 * Three small page-wide effects, mounted once per page (DESIGN.md, Gerak):
 * - section labels (.eyebrow) decode from hex into words once, as a block hash resolves;
 * - result figures count up when they scroll into view (countUp.ts);
 * - work cards carry a light that follows the pointer (--mx/--my, drawn in CSS).
 * Nothing runs under prefers-reduced-motion; the text is the real text before, during and after.
 */
export function Ambient() {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const cleanups: Array<() => void> = []

    // pointer light: one listener for every card, no work when the pointer is elsewhere
    if (matchMedia('(hover: hover)').matches) {
      const onMove = (e: PointerEvent) => {
        const card = (e.target as Element | null)?.closest?.('.wcard') as HTMLElement | null
        if (!card) return
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${e.clientX - r.left}px`)
        card.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
      document.addEventListener('pointermove', onMove, { passive: true })
      cleanups.push(() => document.removeEventListener('pointermove', onMove))
    }

    // result figures count up from 0 when they scroll into view; ones already on screen at load stay as they are
    // (the chain panels count when their panel opens, in ChainSection)
    if (!reduce) {
      const figures = [...document.querySelectorAll<HTMLElement>('main .stats b, main .w-stats b, main .glance dt')].filter((el) => !el.closest('.chain-panel'))
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          io.unobserve(e.target)
          countUp(e.target as HTMLElement)
        }
      }, { rootMargin: '0px 0px -10% 0px' })
      for (const el of figures) {
        if (el.getBoundingClientRect().top < innerHeight) el.dataset.counted = '1'
        else io.observe(el)
      }
      cleanups.push(() => io.disconnect())
    }

    if (!reduce) {
      let alive = true
      // loaded after the page is up: the decode is decoration, never on the critical path
      Promise.all([import('gsap'), import('gsap/ScrambleTextPlugin'), document.fonts.ready]).then(([{ default: gsap }, { ScrambleTextPlugin }]) => {
        if (!alive) return
        gsap.registerPlugin(ScrambleTextPlugin)
        // plain-text labels only (a label holding a <time> or a live hash keeps its markup), not the hero's
        const labels = [...document.querySelectorAll<HTMLElement>('main .eyebrow')].filter((el) => el.children.length === 0 && !el.closest('.hero'))
        const decode = (el: HTMLElement) => {
          const text = el.textContent ?? ''
          el.setAttribute('aria-label', text)
          gsap.to(el, { duration: Math.min(1.1, 0.35 + text.length * 0.02), ease: 'none', scrambleText: { text, chars: HEX, speed: 0.6, revealDelay: 0.1 }, onComplete: () => el.removeAttribute('aria-label') })
        }
        const io = new IntersectionObserver((entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue
            io.unobserve(e.target)
            decode(e.target as HTMLElement)
          }
        }, { rootMargin: '0px 0px -12% 0px' })
        labels.forEach((el) => io.observe(el))
        cleanups.push(() => io.disconnect())
      })
      cleanups.push(() => { alive = false })
    }
    return () => cleanups.forEach((c) => c())
  }, [])
  return null
}
