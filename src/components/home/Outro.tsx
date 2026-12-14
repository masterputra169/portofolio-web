'use client'

import { useRef, type PointerEvent, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import type { Lang } from '@/content/types'
import { SITE, SOCIALS } from '@/content/site'
import { UI, href, t } from '@/content/i18n'
import { bus } from '@/scene/bus'
import { RevealText } from '../motion/Reveal'
import { openTerminal } from '../terminalEvents'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrambleTextPlugin)

/** "Your block is next.": the word block (Blok) gets its own span, drawn orange and decoded from hex once. */
function withBlock(line: string): ReactNode {
  const m = line.match(/\b(block|blok)\b/i)
  if (!m || m.index === undefined) return line
  return (
    <>
      {line.slice(0, m.index)}
      <span className="outro-block">{m[0]}</span>
      {line.slice(m.index + m[0].length)}
    </>
  )
}

export function Outro({ lang }: { lang: Lang }) {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'center center',
        onUpdate: (self) => { bus.outro = self.progress },
        onLeaveBack: () => { bus.outro = 0 },
      })
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(gsap.utils.toArray('.outro-row > *', root.current), {
          // opacity, not autoAlpha: the contact links stay in the tab order before they scroll in
          opacity: 0, y: 24, duration: 0.9, ease: 'power4.out', stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: 'top 55%', toggleActions: 'play none none reverse' },
        })
        // once the words have risen, the block word resolves like a hash (the deepest element holding its text,
        // since the word reveal wraps it in masks)
        const block = root.current?.querySelector<HTMLElement>('.outro-block')
        if (block) {
          ScrollTrigger.create({
            trigger: block,
            start: 'top 75%',
            once: true,
            onEnter: () => {
              let el: HTMLElement = block
              while (el.firstElementChild && el.children.length === 1) el = el.firstElementChild as HTMLElement
              const text = el.textContent ?? ''
              gsap.to(el, { delay: 0.7, duration: 1, ease: 'none', scrambleText: { text, chars: '0123456789abcdef', speed: 0.5, revealDelay: 0.25 } })
            },
          })
        }
      })
    },
    { scope: root },
  )

  // magnetic buttons
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    gsap.to(el, { x: ((e.clientX - r.left) / r.width - 0.5) * 14, y: ((e.clientY - r.top) / r.height - 0.5) * 10, duration: 0.4, ease: 'power3.out' })
  }
  const onLeave = (e: PointerEvent<HTMLElement>) => gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.7, ease: 'expo.out' })

  return (
    <section ref={root} className="outro" id="contact">
      <RevealText className="outro-title">{withBlock(t(UI.outro, lang))}</RevealText>
      <p className="now"><span className="dot" aria-hidden="true" />{t(SITE.status, lang)}</p>
      <div className="outro-row">
        {SITE.email ? <a className="cta p" href={`mailto:${SITE.email}`} onPointerMove={onMove} onPointerLeave={onLeave}>{SITE.email}</a> : null}
        {SITE.cv ? <a className="cta" href={href(lang, '/cv/')} onPointerMove={onMove} onPointerLeave={onLeave}>{t(UI.cv, lang)}</a> : null}
        <a className={SITE.email ? 'cta' : 'cta p'} href={`https://github.com/${SITE.githubUser}`} target="_blank" rel="noopener" onPointerMove={onMove} onPointerLeave={onLeave}>{t(UI.allRepos, lang)} ↗</a>
        {SOCIALS.filter((s) => s.key !== 'github').map((s) => (
          <a key={s.key} className="cta" href={s.url} target="_blank" rel="me noopener" onPointerMove={onMove} onPointerLeave={onLeave}>
            {s.key === 'x' ? <img className="cta-av" src={SITE.xProfile.avatar} alt={t(UI.xAvatar, lang)} width={24} height={24} /> : null}
            {s.label} {s.handle} ↗
          </a>
        ))}
        <button className="cta" type="button" onClick={openTerminal} onPointerMove={onMove} onPointerLeave={onLeave}>{t(UI.tryTerminal, lang)}</button>
      </div>
    </section>
  )
}
