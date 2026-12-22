'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Lang } from '@/content/types'
import { ARCS, SITE, SOCIALS } from '@/content/site'
import { UI, href, t } from '@/content/i18n'
import { sha256, shortHash } from '@/lib/pow'
import { HeroStill } from './ChainStill'
import { mineOffThread } from '@/lib/mineOffThread'
import { bus } from '@/scene/bus'
import { openXProfile } from '../XProfile'
import type { GenesisScene, SceneProject } from '@/scene/genesis'

gsap.registerPlugin(useGSAP, ScrambleTextPlugin, ScrollTrigger)

const EASE_OUT = 'expo.out'
const EASE_IN_OUT = 'power3.inOut'

/**
 * Whether this device should get the 3D scene at all. three.js and the scene are ~520 KB of JavaScript and
 * a GPU workload; a device that would render them on the CPU, asks to save data, or has little memory gets
 * the static background instead and never downloads them (DESIGN.md, "the page never waits for the block").
 */
function sceneVerdict(): { ok: true } | { ok: false; why: string } {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return { ok: false, why: 'the device asks for reduced motion' }
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  if (nav.connection?.saveData) return { ok: false, why: 'the browser asks to save data' }
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return { ok: false, why: `low memory (${nav.deviceMemory} GB)` }
  try {
    const probe = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true })
    if (!probe) return { ok: false, why: 'no hardware WebGL (software rendering or blocked GPU)' }
    const dbg = probe.getExtension('WEBGL_debug_renderer_info')
    const name = String(probe.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : probe.RENDERER) ?? '')
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(name)) return { ok: false, why: `software WebGL (${name})` }
  } catch {
    return { ok: false, why: 'WebGL probe failed' }
  }
  return { ok: true }
}

/** run after the page has loaded and the main thread is idle, so the scene never competes with first paint */
const afterIdle = (fn: () => void) => {
  const go = () => {
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    if (ric) ric(fn, { timeout: 2500 })
    else window.setTimeout(fn, 300)
  }
  if (document.readyState === 'complete') go()
  else window.addEventListener('load', go, { once: true })
}

export function HeroGenesis({ lang, projects }: { lang: Lang; projects: SceneProject[] }) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const mobile = window.matchMedia('(max-width: 720px)').matches
      const q = gsap.utils.selector(root)
      let scene: GenesisScene | null = null
      let mined: { hash: string; ms: number } | null = null
      let cancelled = false
      let arcTl: gsap.core.Timeline | null = null
      const timers: number[] = []

      bus.introPending = false
      bus.intro = 'none: the page shows at once; the genesis block is mined live in the hero'

      // 1. Mine the genesis block in a worker while the visitor reads. The eyebrow shows the search as it runs.
      const hashEl = q('.g-hash')[0]
      // the block ignites only once its hash is found: the scene and the SVG chain wait for this
      let markMined: () => void = () => {}
      const minedNow = new Promise<void>((res) => { markMined = res })
      const t0 = performance.now()
      const seed = `${SITE.url}|genesis|${new Date().toISOString().slice(0, 10)}|${Math.random().toString(36).slice(2, 8)}`
      mineOffThread(seed, {
        prefix: '00000',
        budgetMs: 2600,
        onTick: (tk) => { if (hashEl && !cancelled) hashEl.textContent = `${t(UI.mining.short, lang)} ${tk.nonce.toLocaleString('en-US')}` },
      }).then((r) => {
        if (cancelled) return
        mined = { hash: r.hash, ms: r.ms }
        if (hashEl) {
          hashEl.textContent = shortHash(r.hash)
          hashEl.title = `${r.hash} · nonce ${r.nonce.toLocaleString('en-US')} · ${(r.ms / 1000).toFixed(2)} s`
          if (!reduced) gsap.fromTo(hashEl, { opacity: 0.35 }, { opacity: 1, duration: 0.6, ease: 'power2.out' })
        }
        bus.setMined(r.hash, r.ms)
        q('.still-hero')[0]?.classList.add('mined')
        markMined()
        bus.introInfo = `mined in ${(r.ms / 1000).toFixed(2)} s, ${((performance.now() - t0) / 1000).toFixed(1)} s after the page started`
        labelBlocks()
      })

      // every block shows a real hash chained from the genesis hash, once both the scene and the hash exist
      const labelBlocks = async () => {
        if (!scene || !mined) return
        await document.fonts.ready
        let prev = mined.hash
        for (let i = 0; i < scene.blocks.length; i++) {
          const h = i === 0 ? mined.hash : await sha256(`${prev}|block|${i}`)
          if (cancelled || !scene) return
          scene.drawLabel(scene.blocks[i], i, h)
          prev = h
        }
        scene.uploadLabels()
      }

      // 2. The 3D chain, only on devices that render it on a GPU, after load and idle.
      const verdict = sceneVerdict()
      if (!verdict.ok) {
        document.documentElement.classList.add('nogl')
        bus.gl = `off: ${verdict.why}`
      } else {
        afterIdle(async () => {
          if (cancelled || !canvas.current) return
          try {
            const { GenesisScene } = await import('@/scene/genesis')
            if (cancelled || !canvas.current) return
            scene = new GenesisScene(canvas.current, projects, {
              mobile,
              onGiveUp: (why) => {
                document.documentElement.classList.add('nogl')
                bus.gl = `off: ${why}`
              },
            })
            await scene.ready()
            if (cancelled || !scene) return
            scene.start()
            bus.gl = `full (${scene.gpu})`
            canvas.current.classList.add('on')
            playScene(scene)
            labelBlocks()
          } catch (err) {
            document.documentElement.classList.add('nogl')
            bus.gl = `off: ${(err as Error).message}`
          }
        })
      }

      // the genesis block ignites and the chain extends behind the text once the hash is found; the text never waits for it
      const playScene = (sc: GenesisScene) => {
        const st = sc.state
        const tl = gsap.timeline({ defaults: { ease: EASE_OUT } })
        tl.to(st, { alpha: 1, duration: 1.2, ease: 'power2.out' }, 0)
          .to(st, { bloom: 0.45, duration: 1.2 }, 0)
          .to(st, { spread: 1.9, flow: 0.9, duration: 1.4, ease: EASE_IN_OUT }, 0)
          // the unlit genesis block is there from the start, waiting for its hash
          .to(sc.blocks[0], { scale: 1, duration: 1.1 }, 0)
        tl.addLabel('ignite', 0.5)
        // the streams keep flowing (the mining); the genesis block lights up when the nonce is found, not before
        if (!mined) {
          // Just before the label: a pause at the same time as 'ignite' would still fire the flash set at it.
          // Both orders must work. If the hash arrives first (a slow machine that used its whole budget, while
          // the timeline is still before 0.49), resume() does nothing and the playhead would then stop at the
          // pause for good, frozen with the ring at its start size. So the pause itself checks whether the hash
          // is already in, and the promise only resumes a timeline that is actually waiting at the pause.
          let waiting = false
          tl.addPause(0.49, () => {
            if (mined) gsap.delayedCall(0, () => { if (!cancelled) tl.resume() })
            else waiting = true
          })
          minedNow.then(() => { if (!cancelled && waiting) tl.resume() })
        }
        const g = sc.blocks[0]
        tl.call(() => { bus.litInfo = `block #0 lit ${((performance.now() - t0) / 1000).toFixed(2)} s after the page started` }, undefined, 'ignite')
        tl.fromTo(g, { on: 0 }, { on: 1, duration: 0.9 }, 'ignite')
          .set(st, { bloom: 1.1, exposure: 1.3 }, 'ignite')
          .to(st, { bloom: 0.45, exposure: 1, duration: 1.4, ease: 'expo.out' }, 'ignite')
          .to(st, { spread: 1.25, flow: 0.4, duration: 1.8, ease: EASE_IN_OUT }, 'ignite')
          // a pillar of light marks the mined block and a shockwave runs out along the ledger grid
          .set(st, { pillar: 2.2 }, 'ignite')
          .to(st, { pillar: 0.35, duration: 2.4, ease: 'expo.out' }, 'ignite')
          .set(st, { ripple: 0, rippleA: 3 }, 'ignite')
          .to(st, { ripple: 34, duration: 2.6, ease: 'power2.out' }, 'ignite')
          .to(st, { rippleA: 0, duration: 2.6, ease: 'power1.in' }, 'ignite')
          // camera dollies back from the genesis block to the hero framing
          .to(st, { intro: 0, duration: 2.2, ease: EASE_IN_OUT }, 'ignite+=0.1')
        sc.links.forEach((l, i) => {
          const at = `ignite+=${0.35 + i * 0.12}`
          tl.to(l, { draw: 1, duration: 0.34, ease: 'power2.out' }, at)
          tl.to(sc.blocks[i + 1], { on: 1, scale: 1, duration: 0.7 }, `${at}+=0.2`)
        })
        tl.to(st, { packets: 1, duration: 0.8, ease: 'power2.out' }, `ignite+=${0.35 + sc.links.length * 0.12}`)
      }

      // "current arc" label scrambles through the arcs once; a bar under it fills up to the next one
      // (ARC_HOLD seconds per arc). Paused while hovered or focused; a click hands control to the visitor
      // and stops the automatic cycle (WCAG 2.2.2: nothing moves longer than 5 s on its own).
      const ARC_HOLD = 3
      const startArcs = () => {
        const el = q('.arc-text')[0]
        const bar = q('.arc-bar')[0]
        if (!el || !bar || reduced || cancelled) return
        let i = 0
        const next = () => {
          if (window.scrollY > window.innerHeight * 0.9 || document.hidden) return
          i = (i + 1) % ARCS.length
          gsap.to(el, { duration: 0.5, overwrite: true, scrambleText: { text: ARCS[i].label, chars: '0123456789abcdef', speed: 1 } })
        }
        const stop = () => { arcTl?.kill(); arcTl = null; gsap.set(bar, { scaleX: 0 }) }
        arcTl = gsap.timeline({ repeat: ARCS.length - 1, onComplete: stop })
        arcTl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: ARC_HOLD, ease: 'none', immediateRender: true }).call(next)
        const btn = el.closest('button')
        const hold = () => arcTl?.pause()
        const resume = () => { if (btn && (btn.matches(':hover') || btn === document.activeElement)) return; arcTl?.resume() }
        btn?.addEventListener('pointerenter', hold)
        btn?.addEventListener('focus', hold)
        btn?.addEventListener('pointerleave', resume)
        btn?.addEventListener('blur', resume)
        ;(root.current as HTMLDivElement & { __nextArc?: () => void }).__nextArc = () => {
          stop()
          next()
        }
      }
      timers.push(window.setTimeout(startArcs, 2200))

      // The canvas is fixed behind the page, so it always "intersects" the viewport. Between the
      // chain and the outro the opaque .solid sections hide it completely; stop rendering there.
      // .solid fades in over its first 18vh, so it covers the viewport once its top is 18% above it.
      const solid = document.querySelector<HTMLElement>('.solid')
      const cover = solid
        ? ScrollTrigger.create({
            trigger: solid, start: 'top -18%', end: 'bottom bottom',
            // measured after the pinned chain section adds its spacer (created later, by ChainSection)
            refreshPriority: -1,
            onToggle: (self) => { bus.covered = self.isActive },
          })
        : null

      return () => {
        cancelled = true
        cover?.kill()
        bus.covered = false
        timers.forEach((id) => window.clearTimeout(id))
        arcTl?.kill()
        scene?.dispose()
        scene = null
      }
    },
    { scope: root },
  )

  const nextArc = () => (root.current as (HTMLDivElement & { __nextArc?: () => void }) | null)?.__nextArc?.()

  return (
    <div ref={root} className="hero-wrap">
      <canvas ref={canvas} className="gl" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <HeroStill />

      <section className="hero" id="top">
        <div className="hero-eyebrow">{t(UI.heroEyebrow, lang)} · <b className="g-hash">{t(UI.mining.short, lang)} 0</b></div>
        <h1 className={`hero-title${t(SITE.tagline, lang).length > 52 ? ' long' : ''}`}>{t(SITE.tagline, lang)}</h1>
        <div className="hero-sub">
          <p className="hero-lede">{t(SITE.identity, lang)}</p>
          <div className="hero-row">
            <a className="cta p" href={href(lang, '/work/')}>{t(UI.viewWork, lang)}</a>
            {SITE.cv ? <a className="cta" href={href(lang, '/cv/')}>{t(UI.cv, lang)}</a> : null}
            <button className="arc" type="button" onClick={nextArc} aria-label="Current arc. Click to switch.">
              <span>{t(UI.currentArc, lang)}&nbsp;</span>
              <span className="arc-text">{ARCS[0].label}</span>
              <span className="arc-bar" aria-hidden="true" />
            </button>
          </div>
          <div className="soc">
            {SOCIALS.map((s) => (
              <span key={s.key} className={s.key === 'x' ? 'soc-x' : 'soc-item'}>
                {s.key === 'x' ? (
                  <button type="button" className="soc-av" onClick={openXProfile} aria-haspopup="dialog" aria-label={t(UI.viewProfile, lang)}>
                    <img src={SITE.xProfile.avatar} alt={t(UI.xAvatar, lang)} width={26} height={26} />
                  </button>
                ) : null}
                <a href={s.url} rel="me noopener" target="_blank"><span>{s.label}</span> {s.handle}</a>
              </span>
            ))}
          </div>
        </div>
        <div className="scroll-hint" aria-hidden="true">{t(UI.scroll, lang)}<i /></div>
      </section>
    </div>
  )
}
