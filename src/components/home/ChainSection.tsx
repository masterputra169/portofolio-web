'use client'

import { useRef, type CSSProperties } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import type { Lang, ProjectCard } from '@/content/types'
import { UI, href, t } from '@/content/i18n'
import { bus } from '@/scene/bus'
import { ChainStill } from './ChainStill'
import { countUp } from '../motion/countUp'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin)

const CAT_COLOR: Record<string, string> = { web3: 'var(--crypto)', ml: 'var(--ai)', ai: 'var(--ai)', desktop: 'var(--dev)', tools: 'var(--dev)', research: 'var(--ai)', fullstack: 'var(--dev)', other: 'var(--mut)' }
/** A short, stable tx-style id per project (FNV-1a of the slug); a label, not an on-chain transaction. */
const txId = (slug: string) => {
  let h = 0x811c9dc5
  for (const ch of slug) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0
  const x = h.toString(16).padStart(8, '0')
  return `0x${x.slice(0, 4)}…${x.slice(5)}`
}

/** Pinned scroll narrative: the camera flies along the chain and each block opens into a project. */
export function ChainSection({ lang, projects }: { lang: Lang; projects: ProjectCard[] }) {
  const root = useRef<HTMLElement>(null)
  // every curated case study, in the order of CURATED; the 3D chain has room for fourteen
  const featured = projects.filter((p) => p.hasCase).slice(0, 14)

  useGSAP(
    (_ctx, contextSafe) => {
      // The chain sits below the hero, so its timeline (the pin, up to nine panels, every item in them) is built on the visitor's
      // first scroll or key press instead of during page start-up: on a slow phone that work was most of the
      // home page's blocking time (DESIGN.md, Anggaran performa).
      let built = false
      const build = contextSafe!(() => {
        if (built) return
        built = true
        const q = gsap.utils.selector(root)
        const panels = q('.chain-panel')
        const bars = q('.rail i b')
        const stillBlocks = q('.cs-p')
        const stillLinks = q('.cs-ln')
        const stillShots = q('.cs-shot')
        const mm = gsap.matchMedia()
        // only the panel on screen takes clicks; the others sit transparent on top of it
        let last = -1
        const decodeTx = (i: number) => {
          const el = panels[i]?.querySelector<HTMLElement>('.cp-tx span')
          if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
          const text = el.dataset.text ?? (el.dataset.text = el.textContent ?? '')
          gsap.to(el, { duration: 0.7, ease: 'none', overwrite: true, scrambleText: { text, chars: '0123456789abcdef', speed: 0.7, revealDelay: 0.15 } })
        }
        const setOn = (i: number) => {
          if (i !== last && i >= 0) {
          decodeTx(i)
          panels[i]?.querySelectorAll<HTMLElement>('.stats b').forEach((b) => countUp(b, 700))
        }
          last = i
          panels.forEach((p, k) => p.classList.toggle('on', k === i))
          stillBlocks.forEach((b, k) => b.classList.toggle('on', k === i))
          const nogl = document.documentElement.classList.contains('nogl')
          stillShots.forEach((l: HTMLElement, k) => {
            l.classList.toggle('on', k === i)
            if (nogl && i >= 0 && l.dataset.src && (k === i || k === i + 1)) {
              l.style.backgroundImage = `url(${l.dataset.src})`
              delete l.dataset.src
            }
          })
          stillLinks.forEach((l, k) => l.classList.toggle('on', k === i))
          if (root.current) root.current.dataset.active = String(i + 1)
        }

        mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
          const { motion } = ctx.conditions as { motion: boolean }
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              // ten projects at a full screen each would be a long walk: 0.8 of a screen per block
              end: () => `+=${window.innerHeight * 0.8 * (featured.length + 0.6)}`,
              pin: q('.chain-stage')[0],
              scrub: motion ? 1 : true,
              anticipatePin: 1,
              onUpdate: (self) => {
                bus.scroll = self.progress
                const seg = self.progress * (featured.length + 0.6) - 0.3
                bus.focus = Math.max(0, seg + 0.5)
                bus.active = seg >= 0 && seg < featured.length ? Math.floor(seg) : -1
                setOn(bus.active)
              },
              onToggle: (self) => { if (!self.isActive) setOn(-1) },
              onLeave: () => { bus.active = -1 },
              onLeaveBack: () => { bus.active = -1; bus.scroll = 0; bus.focus = 0 },
            },
          })
          tl.to({}, { duration: 0.3 })
          panels.forEach((p, i) => {
            const kids = p.querySelectorAll('.cp-item')
            const at = 0.3 + i
            if (motion) {
              tl.fromTo(p, { opacity: 0, y: 70, rotateX: -8 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.18, ease: 'power3.out' }, at)
                .fromTo(kids, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.16, stagger: 0.022, ease: 'power3.out' }, at + 0.02)
                .fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: 1 }, at)
                .to(p, { opacity: 0, y: -60, duration: 0.16, ease: 'power2.in' }, at + 0.84)
            } else {
              tl.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.05 }, at).to(p, { opacity: 0, duration: 0.05 }, at + 0.9)
            }
          })
          tl.to({}, { duration: 0.3 })

          // Keyboard: Tab into a panel's link scrolls the page to where that panel is fully shown.
          // (Panels fade with opacity, not visibility, so their links stay in the tab order.)
          const onFocus = (e: FocusEvent) => {
            const panel = (e.target as Element).closest('.chain-panel')
            const st = tl.scrollTrigger
            if (!panel || !st) return
            const i = panels.indexOf(panel as HTMLElement)
            const at = (0.3 + i + 0.45) / tl.duration()
            window.scrollTo({ top: st.start + (st.end - st.start) * at, behavior: 'instant' })
            tl.progress(at)
            setOn(i)
          }
          const el = root.current
          el?.addEventListener('focusin', onFocus)
          return () => el?.removeEventListener('focusin', onFocus)
        })
        ScrollTrigger.refresh()
      })
      const intents = ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'] as const
      const onIntent = () => {
        intents.forEach((ev) => window.removeEventListener(ev, onIntent))
        build()
      }
      intents.forEach((ev) => window.addEventListener(ev, onIntent, { passive: true }))
      // opened already scrolled down (a reload, a #work link): build at once
      if (window.scrollY > 0 || location.hash) onIntent()
      return () => intents.forEach((ev) => window.removeEventListener(ev, onIntent))
    },
    { scope: root, dependencies: [featured.length] },
  )

  return (
    <section ref={root} className="chain" id="work" aria-label={lang === 'en' ? 'Selected work' : 'Karya pilihan'}>
      <div className="chain-stage">
        <ChainStill projects={featured} />
        <div className="rail" aria-hidden="true">
          {featured.map((p, i) => (
            <div key={p.slug}><i><b /></i><span>#{i + 1}</span></div>
          ))}
        </div>
        {featured.map((p, i) => (
          <article key={p.slug} className="chain-panel" aria-labelledby={`cp-${p.slug}`} style={{ '--lane': CAT_COLOR[p.categories[0]] } as CSSProperties}>
            <div className="cp-item cp-tx"><span>block #{i + 1} · tx {txId(p.slug)}</span><b>● {t(UI.confirmed, lang)}</b></div>
            <div className="cp-item cp-cat" style={{ color: CAT_COLOR[p.categories[0]] ?? 'var(--mut)' }}>
              {p.categories.map((c) => t(UI.categories[c], lang)).join(' · ')}
            </div>
            <h2 className="cp-item" id={`cp-${p.slug}`} style={{ viewTransitionName: `t-${p.slug}` }}>{p.title}</h2>
            <p className="cp-item">{t(p.summary, lang)}</p>
            {p.stats.length ? (
              <div className="cp-item stats">
                {p.stats.slice(0, 3).map((s) => (
                  <div key={s.value + s.label.en}><b>{s.value}</b><span>{t(s.label, lang)}</span></div>
                ))}
              </div>
            ) : null}
            <div className="cp-item cp-links">
              <a href={href(lang, `/work/${p.slug}/`)}>{t(UI.readCase, lang)}</a>
              {p.repoUrl ? <a href={p.repoUrl} target="_blank" rel="noopener">{t(UI.onGithub, lang)} ↗</a> : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
