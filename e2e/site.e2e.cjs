// Frontend end-to-end checks with Playwright. Prints PASS/FAIL per check and exits 1 on any failure.
//   BASE=http://127.0.0.1:8787 node e2e/site.e2e.cjs     (a local `wrangler dev` of ./out, as CI does)
//   node e2e/site.e2e.cjs                                (the live site)
// Needs `playwright` and `axe-core` (CI installs them with --no-save) and a Chromium from `npx playwright install chromium`.
const playwright = require('playwright')
const { chromium, devices } = playwright
const fs = require('fs')
const BASE = process.env.BASE || 'https://masterputra.tech'
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const IGNORE = /cloudflareinsights|challenge-platform|cdn-cgi|ERR_TUNNEL_CONNECTION_FAILED/
const results = []
const ok = (name, pass, info = '') => { results.push({ name, pass, info }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  · ' + info : ''}`) }

;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 1366, height: 800 } })

  // ---------- 1. every page in the sitemap ----------
  const sm = await (await ctx.request.get(BASE + '/sitemap.xml')).text()
  const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace('https://masterputra.tech', BASE))
  const alts = [...sm.matchAll(/hreflang="id" href="([^"]+)"/g)].map((m) => m[1].replace('https://masterputra.tech', BASE))
  const pages = [...new Set([...urls, ...alts])]
  ok('sitemap lists pages', pages.length >= 20, `${pages.length} URLs (EN + ID)`)
  const internal = new Set()
  for (const u of pages) {
    const p = await ctx.newPage()
    const errs = []
    p.on('pageerror', (e) => errs.push('pageerror: ' + e.message))
    p.on('console', (m) => { if (m.type() === 'error' && !IGNORE.test(m.text())) errs.push('console: ' + m.text().slice(0, 120)) })
    // ERR_ABORTED is a request the browser cancelled itself (a prefetch still in flight when the tab closes), not a failure of the site
    p.on('requestfailed', (r) => { const why = r.failure()?.errorText || ''; if (!IGNORE.test(r.url()) && !/ERR_ABORTED/.test(why)) errs.push(`failed: ${r.url()} (${why})`) })
    const res = await p.goto(u, { waitUntil: 'networkidle' })
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } scrollTo(0, 0) })
    await p.waitForTimeout(400)
    const info = await p.evaluate(() => {
      const d = document.querySelector('meta[name=description]')?.content || ''
      const imgs = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').map((i) => i.src)
      return {
        title: document.title, lang: document.documentElement.lang, dlen: d.length,
        canon: document.querySelector('link[rel=canonical]')?.href || '', h1: document.querySelectorAll('h1').length,
        og: !!document.querySelector('meta[property="og:image"]'), brokenImgs: imgs,
        links: [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((h) => h.startsWith(location.origin)),
      }
    })
    info.links.forEach((l) => internal.add(l.split('#')[0]))
    const isId = new URL(u).pathname.startsWith('/id')
    const probs = []
    if (res.status() !== 200) probs.push('status ' + res.status())
    if (!info.title) probs.push('no title')
    if (info.lang !== (isId ? 'id' : 'en')) probs.push('lang=' + info.lang)
    if (info.dlen < 50 || info.dlen > 160) probs.push('description ' + info.dlen)
    if (!info.canon) probs.push('no canonical')
    if (info.h1 !== 1) probs.push(info.h1 + ' h1')
    if (!info.og) probs.push('no og:image')
    if (info.brokenImgs.length) probs.push('broken img ' + info.brokenImgs.join(','))
    probs.push(...errs)
    ok('page ' + new URL(u).pathname, probs.length === 0, probs.join(' | ') || `${res.status()} · lang ${info.lang} · desc ${info.dlen}`)
    await p.close()
  }

  // ---------- 1b. notes: a draft is reachable for review but never indexed or listed ----------
  {
    const p = await ctx.newPage()
    const r = await p.goto(BASE + '/notes/', { waitUntil: 'domcontentloaded' })
    const drafts = await p.evaluate(async () => {
      const out = []
      for (const slug of ['model-said-88-won-68', 'usdc-to-qris-indonesia', 'media-downloader-without-ffmpeg']) {
        const res = await fetch(`/notes/${slug}/`)
        if (!res.ok) { out.push(`${slug}: ${res.status}`); continue }
        const h = await res.text()
        const draft = h.includes('note-draft')
        const noindex = /<meta name="robots" content="noindex/.test(h)
        if (draft !== noindex) out.push(`${slug}: draft=${draft} noindex=${noindex}`)
        if (draft && h.includes('"articleBody"')) out.push(`${slug}: body in JSON-LD`)
      }
      return out
    })
    ok('/notes/ answers', r.status() === 200)
    ok('draft notes are noindex, published ones are not', drafts.length === 0, drafts.join(' | ') || 'consistent')
    ok('drafts are not in the sitemap', !/\/notes\/[a-z0-9-]+\//.test(sm) || !(await (await ctx.request.get(BASE + '/notes/model-said-88-won-68/')).text()).includes('note-draft'))
    await p.close()
  }

  // ---------- 1c. notes reach the home page, the feed and share images ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
    ok('home lists the latest notes (BLOCK #7)', (await p.locator('#notes li').count()) >= 1)
    const feed = await (await ctx.request.get(BASE + '/notes/rss.xml')).text()
    const items = (feed.match(/<item>/g) || []).length
    ok('RSS feed lists the published notes', /<rss version="2.0"/.test(feed) && items >= 1, `${items} items`)
    ok('pages link the feed', (await p.locator('link[rel="alternate"][type="application/rss+xml"]').count()) === 1)
    await p.goto(BASE + '/work/polymarket-btc-15-minutes/', { waitUntil: 'domcontentloaded' })
    const og = await p.locator('meta[property="og:image"]').getAttribute('content')
    const img = await ctx.request.get(og.replace('https://masterputra.tech', BASE))
    ok('a case study has its own share image', /\/og\/work\/polymarket-btc-15-minutes\.jpg(\?v=[0-9a-f]{8})?$/.test(og) && img.status() === 200, og)
    await p.close()
  }

  // ---------- 1d. replaceable files carry a content hash, so browsers never show a stale copy ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/cv/', { waitUntil: 'domcontentloaded' })
    const srcs = await p.$$eval('.cv-page img', (is) => is.map((i) => i.getAttribute('src')))
    const pdf = await p.locator('a[download]').getAttribute('href')
    ok('CV images and PDF links are versioned', srcs.length > 0 && srcs.every((s) => /\?v=[0-9a-f]{8}$/.test(s)) && /\?v=[0-9a-f]{8}$/.test(pdf), [...srcs, pdf].join(' '))
    await p.close()
  }

  // ---------- 1e. structured data: every date is a full ISO 8601 date-time (Search Console rejects a bare date) ----------
  {
    const bad = []
    for (const u of ['/about/', '/id/about/', '/notes/model-said-88-won-68/', '/id/notes/usdc-to-qris-indonesia/']) {
      const html = await (await ctx.request.get(BASE + u)).text()
      for (const [, key, val] of html.matchAll(/"(date[A-Za-z]*)":"([^"]*)"/g)) {
        if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(val)) bad.push(`${u} ${key}=${val}`)
      }
    }
    ok('structured-data dates are full date-times', bad.length === 0, bad.join(' | ') || 'ISO 8601 with time zone')
  }

  // ---------- 2. every internal link answers ----------
  const bad = []
  for (const l of internal) {
    const r = await ctx.request.get(l, { maxRedirects: 3 })
    if (r.status() >= 400) bad.push(`${r.status()} ${l}`)
  }
  ok('internal links', bad.length === 0, bad.length ? bad.join(' | ') : `${internal.size} links, all < 400`)

  // ---------- 3. downloads and files ----------
  for (const f of ['/cv-en.pdf', '/cv-id.pdf', '/og.jpg', '/llms.txt', '/robots.txt', '/images/scene/hero.webp', '/images/scene/hero-phone.webp', '/images/scene/next.webp']) {
    const r = await ctx.request.get(BASE + f)
    ok('file ' + f, r.status() === 200 && (await r.body()).length > 100, `${r.status()} · ${r.headers()['content-type']}`)
  }
  const nf = await ctx.request.get(BASE + '/this-page-does-not-exist/')
  ok('unknown URL returns 404', nf.status() === 404, String(nf.status()))

  // ---------- 4. header navigation and language switch ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/', { waitUntil: 'networkidle' })
    for (const [label, want] of [['work', '/work/'], ['journey', '/journey/'], ['about', '/about/']]) {
      await p.locator('.site-header nav > a', { hasText: label }).first().click()
      await p.waitForURL('**' + want)
      ok(`header link "${label}"`, new URL(p.url()).pathname === want, p.url())
    }
    await p.locator('.site-header a[hreflang="id"]').click()
    await p.waitForURL('**/id/about/')
    ok('language switch EN → ID', (await p.evaluate(() => document.documentElement.lang)) === 'id', p.url())
    await p.locator('.site-header a[hreflang="en"]').click()
    await p.waitForURL((u) => new URL(u).pathname === '/about/')
    ok('language switch ID → EN', (await p.evaluate(() => document.documentElement.lang)) === 'en', p.url())
    await p.close()
  }

  // ---------- 5. skip link and keyboard ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/about/', { waitUntil: 'networkidle' })
    await p.keyboard.press('Tab')
    const first = await p.evaluate(() => ({ cls: document.activeElement.className, text: document.activeElement.textContent.trim() }))
    ok('first Tab lands on the skip link', /skip/.test(first.cls), first.text)
    await p.keyboard.press('Enter')
    await p.waitForTimeout(300)
    ok('skip link moves to main content', await p.evaluate(() => location.hash.length > 1 || document.activeElement.tagName === 'MAIN'), await p.evaluate(() => location.hash))
    await p.close()
  }

  // ---------- 6. terminal ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/', { waitUntil: 'networkidle' })
    ok('terminal not loaded before it is opened', (await p.locator('.term').count()) === 0)
    await p.locator('body').press('`')
    await p.waitForSelector('.term.open', { timeout: 8000 }).catch(() => {})
    ok('backtick opens the terminal', (await p.locator('.term.open').count()) === 1)
    for (const [cmd, want] of [['help', /whoami/], ['whoami', /Timotius/], ['ls', /dollarkilat/], ['certs', /IBM/], ['nope', /command not found/]]) {
      await p.locator('.term-form input').fill(cmd)
      await p.locator('.term-form input').press('Enter')
      await p.waitForTimeout(250)
      ok(`terminal "${cmd}"`, want.test(await p.locator('.term-out').innerText()))
    }
    await p.keyboard.press('Escape')
    await p.waitForTimeout(400)
    ok('Escape closes the terminal', (await p.locator('.term.open').count()) === 0)
    await p.locator('.site-header button[aria-label="Open terminal"]').click()
    await p.waitForSelector('.term.open', { timeout: 5000 }).catch(() => {})
    ok('header button opens the terminal', (await p.locator('.term.open').count()) === 1)
    await p.close()
  }

  // ---------- 7. X profile pop-up ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/about/', { waitUntil: 'networkidle' })
    await p.locator('.xbadge-av').click()
    await p.waitForTimeout(500)
    ok('X pop-up opens', await p.evaluate(() => document.querySelector('dialog.xmodal')?.open === true))
    ok('X pop-up images load', await p.evaluate(() => [...document.querySelectorAll('dialog.xmodal img')].every((i) => i.complete && i.naturalWidth > 0)))
    await p.keyboard.press('Escape')
    await p.waitForTimeout(300)
    ok('Escape closes the X pop-up', await p.evaluate(() => document.querySelector('dialog.xmodal')?.open === false))
    await p.locator('.xbadge-av').click(); await p.waitForTimeout(400)
    await p.locator('.xm-close').click(); await p.waitForTimeout(300)
    ok('close button closes the X pop-up', await p.evaluate(() => document.querySelector('dialog.xmodal')?.open === false))
    // FAQ
    const det = p.locator('.faq-list details').first()
    await det.locator('summary').click()
    ok('FAQ item opens', await det.evaluate((d) => d.open))
    ok('FAQ has 5 questions', (await p.locator('.faq-list details').count()) === 5)
    await p.close()
  }

  // ---------- 8. /work filters ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/work/', { waitUntil: 'networkidle' })
    const total = await p.locator('a.wcard:not([hidden])').count()
    const cases = await p.locator('a.wcard.case').count()
    ok('/work shows the case studies', cases >= 6, `${cases} case studies, ${total} cards`)
    const btns = p.locator('.filters button')
    const n = await btns.count()
    const counts = []
    for (let i = 1; i < n; i++) {
      await btns.nth(i).click(); await p.waitForTimeout(700)
      const label = (await btns.nth(i).innerText()).trim()
      const shown = await p.locator('.wcard:not([hidden])').count()
      const pressed = await btns.nth(i).getAttribute('aria-pressed')
      counts.push(`${label} ${shown}`)
      if (shown === 0 || pressed !== 'true') ok(`filter "${label}"`, false, `shown ${shown}, pressed ${pressed}`)
    }
    await btns.nth(0).click(); await p.waitForTimeout(700)
    ok('every filter shows cards and resets', (await p.locator('a.wcard:not([hidden])').count()) === total, counts.join(' · '))
    await p.close()
  }

  // ---------- 8b. motion: pointer light on cards, view transition from card to case study ----------
  {
    const c = await b.newContext({ viewport: { width: 1366, height: 800 } })
    await c.addInitScript(() => addEventListener('pagereveal', (e) => sessionStorage.setItem('vt', String(!!e.viewTransition))))
    const p = await c.newPage()
    await p.goto(BASE + '/work/', { waitUntil: 'networkidle' })
    const card = p.locator('a.wcard.case').first()
    const box = await card.boundingBox()
    await p.mouse.move(box.x + 50, box.y + 30)
    await p.waitForTimeout(400)
    ok('card light follows the pointer', await card.evaluate((el) => getComputedStyle(el).getPropertyValue('--mx').trim() === '50px' && getComputedStyle(el, '::after').opacity === '1'))
    const slug = (await card.getAttribute('href')).split('/').filter(Boolean).pop()
    // the new page reports on its first frame (pagereveal), a moment after the URL changes: clear the old value and wait for it
    await p.evaluate(() => sessionStorage.removeItem('vt'))
    await card.click()
    await p.waitForURL(`**/work/${slug}/`)
    await p.waitForFunction(() => sessionStorage.getItem('vt') !== null, null, { timeout: 5000 }).catch(() => {})
    ok('card → case study runs a view transition', (await p.evaluate(() => sessionStorage.getItem('vt'))) === 'true')
    ok('card title and page title share a transition name', (await p.evaluate(() => getComputedStyle(document.querySelector('h1')).viewTransitionName)) === `t-${slug}`)
    await c.close()
  }

  // ---------- 8c. genesis order: block #0 lights up only once its hash is found ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/', { waitUntil: 'commit' })
    let litBeforeHash = false, sawMining = false, lit = false
    for (let i = 0; i < 60 && !lit; i++) {
      const f = await p.evaluate(() => ({ mined: !!document.querySelector('.still-hero.mined'), eyebrow: document.querySelector('.g-hash')?.textContent || '' })).catch(() => null)
      if (f) {
        const hashShown = /^0{4}/i.test(f.eyebrow.trim())
        if (!hashShown && f.eyebrow) sawMining = true
        if (f.mined && !hashShown) litBeforeHash = true
        lit = f.mined
      }
      await p.waitForTimeout(100)
    }
    ok('genesis block lights up only after the nonce is found', lit && !litBeforeHash, `mining seen: ${sawMining}`)
    await p.close()
  }

  // ---------- 9. home: marquee, chain panels, drawing where 3D does not run ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/', { waitUntil: 'networkidle' })
    await p.waitForTimeout(3000)
    const eyebrow = await p.locator('.g-hash').innerText()
    ok('genesis block is mined in the browser', /^0{4}/i.test(eyebrow.trim()), eyebrow)
    const nogl = await p.evaluate(() => document.documentElement.classList.contains('nogl'))
    ok('no GPU here: the still of the scene is shown', !nogl || (await p.locator('.still-hero').isVisible()), nogl ? 'nogl' : 'WebGL on')
    const early = await p.evaluate(() => [...document.querySelectorAll('.cs-shot')].filter((d) => d.style.backgroundImage).length)
    const st = await p.evaluate(() => document.querySelector('#work').getBoundingClientRect().top + scrollY)
    const n = await p.locator('.chain-panel').count()
    const seen = []
    for (let i = 0; i < n; i++) {
      // one project is 0.8 of a screen (ChainSection)
      await p.evaluate((y) => scrollTo(0, y), st + 800 * 0.8 * (0.3 + i + 0.45))
      await p.waitForTimeout(1400)
      seen.push(await p.evaluate(() => { const on = document.querySelector('.chain-panel.on'); return on ? on.querySelector('h2').textContent : '-' }))
    }
    ok('chain shows every featured project in turn', n >= 4 && new Set(seen).size === n && !seen.includes('-'), seen.join(' → '))
    ok('the open project lights its block', await p.evaluate((n) => document.querySelector('#work').dataset.active === String(n) && document.querySelectorAll('.cs-p.on').length === 1, n))
    ok('without 3D the open project shows its picture', !nogl || (await p.evaluate(() => { const i = document.querySelector('.cs-shot.on'); return !!i && /url\(/.test(i.style.backgroundImage) && i.offsetHeight > 100 })))
    ok('pictures of the chain load one step ahead, not with the page', !nogl || early === 0, `${early} loaded before scrolling`)
    await p.locator('.mq-ctl').scrollIntoViewIfNeeded()
    const before = await p.locator('.mq-ctl').innerText()
    await p.locator('.mq-ctl').click(); await p.waitForTimeout(200)
    const after = await p.locator('.mq-ctl').innerText()
    ok('marquee pause button toggles', before !== after, `${before.trim()} → ${after.trim()}`)
    await p.close()
  }

  // ---------- 10. phone: menu, overflow, tap targets ----------
  {
    const m = await b.newContext({ ...devices['iPhone 13'] })
    const p = await m.newPage()
    await p.goto(BASE + '/', { waitUntil: 'networkidle' })
    await p.locator('.mnav-btn').click()
    ok('phone menu opens', await p.locator('#mnav').isVisible())
    await p.locator('#mnav a', { hasText: /work/i }).click()
    await p.waitForURL('**/work/')
    ok('phone menu link navigates', new URL(p.url()).pathname === '/work/')
    await m.close()
  }
  const layoutBad = []
  for (const w of [320, 390, 768, 1440]) {
    const c = await b.newContext({ viewport: { width: w, height: 800 } })
    for (const u of ['/', '/work/', '/about/', '/work/polymarket-btc-15-minutes/', '/work/bookmarkmaster/', '/cv/', '/certificates/', '/journey/', '/id/', '/notes/usdc-to-qris-indonesia/']) {
      const p = await c.newPage()
      await p.goto(BASE + u, { waitUntil: 'networkidle' })
      const r = await p.evaluate((w) => {
        const over = document.documentElement.scrollWidth > window.innerWidth + 1
        const small = w <= 390 ? [...document.querySelectorAll('a, button, summary')].filter((e) => {
          const b = e.getBoundingClientRect(); const cs = getComputedStyle(e)
          return b.width > 0 && cs.visibility !== 'hidden' && !e.closest('[hidden],.term,dialog,.mq-track,.readme,.case-body p,.faq-list p') && (b.height < 44 && b.width < 44) && !e.classList.contains('skip')
        }).map((e) => (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 20)) : []
        return { over, small }
      }, w)
      if (r.over) layoutBad.push(`${w} ${u} horizontal scroll`)
      if (r.small.length) layoutBad.push(`${w} ${u} small targets: ${r.small.join(', ')}`)
      await p.close()
    }
    await c.close()
  }
  ok('layout at 320 / 390 / 768 / 1440 (10 pages)', layoutBad.length === 0, layoutBad.join(' | ') || 'no horizontal scroll, no tap target under 44 px')

  // ---------- 11. accessibility (axe) and reduced motion ----------
  {
    const c = await b.newContext({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce' })
    const v = []
    for (const u of ['/', '/work/', '/about/', '/work/dollarkilat/', '/id/', '/notes/model-said-88-won-68/', '/id/notes/']) {
      const p = await c.newPage()
      await p.goto(BASE + u, { waitUntil: 'networkidle' })
      await p.waitForTimeout(800)
      await p.addScriptTag({ content: axeSrc })
      const r = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id}(${x.nodes.length})`))
      if (r.length) v.push(`${u}: ${r.join(',')}`)
      if (u === '/') {
        const vis = await p.evaluate(() => ({ title: getComputedStyle(document.querySelector('.hero-title')).opacity, still: document.querySelector('.still-hero') && getComputedStyle(document.querySelector('.still-hero')).opacity }))
        ok('reduced motion: hero and drawing visible at once', vis.title === '1' && vis.still === '1', JSON.stringify(vis))
      }
      await p.close()
    }
    ok('axe WCAG 2.2 AA (7 pages, reduced motion)', v.length === 0, v.join(' | ') || '0 violations')
    await c.close()
  }

  // ---------- 12. speed (one load, real network) ----------
  {
    const p = await ctx.newPage()
    await p.goto(BASE + '/', { waitUntil: 'load' })
    await p.waitForTimeout(800)
    const t = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const fcp = performance.getEntriesByName('first-contentful-paint')[0]; return { ttfb: Math.round(n.responseStart), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), fcp: fcp && Math.round(fcp.startTime), kb: Math.round(performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), n.transferSize) / 1024) } })
    ok('home loads fast', t.fcp < 2500 && t.load < 5000, `TTFB ${t.ttfb} ms · FCP ${t.fcp} ms · DOMContentLoaded ${t.dcl} ms · load ${t.load} ms · ${t.kb} KB`)
    await p.close()
  }

  await b.close()

  // ---------- 12b. the 3D scene itself: software WebGL posing as a GPU, so shaders compile and frames draw ----------
  {
    const g = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
    const p = await g.newPage({ viewport: { width: 800, height: 500 } })
    const bad = []
    p.on('pageerror', (e) => bad.push(e.message))
    p.on('console', (m) => { if (/THREE\.|shader|GLSL/i.test(m.text()) && m.type() === 'error') bad.push(m.text().slice(0, 300)) })
    await p.addInitScript(() => {
      for (const C of [WebGLRenderingContext, WebGL2RenderingContext]) { const o = C.prototype.getParameter; C.prototype.getParameter = function (x) { return x === 37446 || x === 7937 ? 'ANGLE (test GPU)' : o.call(this, x) } }
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (k, o) { return get.call(this, k, o && o.failIfMajorPerformanceCaveat ? { ...o, failIfMajorPerformanceCaveat: false } : o) }
      Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 })
    })
    const shots = []
    p.on('request', (r) => { if (/\/images\/work\//.test(r.url())) shots.push(r.url()) })
    await p.goto(BASE + '/', { waitUntil: 'load' })
    const on = await p.waitForSelector('canvas.gl.on', { timeout: 45000 }).then(() => true, () => false)
    await p.waitForTimeout(3000)
    ok('the 3D scene starts and draws without errors', on && bad.length === 0, bad.join(' | '))
    ok('screenshots for the 3D chain wait until the visitor scrolls', shots.length === 0, shots.join(' '))
    // a project on screen: the hologram plays, and the picture is not a black rectangle
    await p.evaluate(() => scrollTo(0, 40)); await p.waitForTimeout(500)
    await p.evaluate(() => scrollTo(0, document.querySelector('#work').getBoundingClientRect().top + scrollY + innerHeight * 0.8 * 1.75))
    await p.waitForTimeout(6000)
    const png = (await p.screenshot({ timeout: 60000 })).toString('base64')
    const lit = await p.evaluate(async (d) => {
      const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode()
      const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d'); c.drawImage(i, 0, 0)
      const a = c.getImageData(0, 80, i.width * 0.35, i.height - 80).data; let n = 0
      for (let k = 0; k < a.length; k += 4) if (a[k] + a[k + 1] + a[k + 2] > 6) n++
      return n / (a.length / 4)
    }, png)
    ok('the 3D chain draws a project, not a black screen', lit > 0.3 && bad.length === 0, `${Math.round(lit * 100)}% of the picture is drawn`)
    // jump to the end of the page and straight back: the camera must not linger on the end of the chain
    const view = () => p.evaluate(() => document.querySelector('canvas[data-view]')?.dataset.view)
    const back = await p.evaluate(() => scrollY)
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    await p.waitForFunction(() => document.querySelector('canvas[data-view]')?.dataset.view === 'end', null, { timeout: 30000 }).catch(() => {})
    const atEnd = await view()
    // count drawn frames, not time: software WebGL is slow. The old glide took 35 frames or more.
    const frames = await p.evaluate(async (y) => {
      scrollTo(0, y)
      let n = 0
      while (n < 60 && document.querySelector('canvas[data-view]').dataset.view !== 'chain') { await new Promise((r) => requestAnimationFrame(r)); n++ }
      return n
    }, back)
    ok('jumping back from the end shows the project at once', atEnd === 'end' && frames <= 8, `end view: ${atEnd} · ${frames} frames`)
    await g.close()
  }

  // ---------- 13. smoke run in other engines: SMOKE_BROWSERS=firefox,webkit ----------
  for (const name of (process.env.SMOKE_BROWSERS || '').split(',').map((x) => x.trim()).filter(Boolean)) {
    const eng = await playwright[name].launch()
    const tag = `[${name}]`
    const errsFor = (pg) => { const e = []; pg.on('pageerror', (x) => e.push(x.message)); return e }
    {
      const c = await eng.newContext({ viewport: { width: 1366, height: 800 } })
      const bad = []
      for (const u of ['/', '/work/', '/about/', '/notes/', '/work/polymarket-btc-15-minutes/', '/notes/model-said-88-won-68/', '/id/', '/cv/']) {
        const pg = await c.newPage(); const e = errsFor(pg)
        const r = await pg.goto(BASE + u, { waitUntil: 'load' })
        await pg.waitForTimeout(600)
        const h1 = await pg.locator('h1').count()
        if (r.status() !== 200 || h1 !== 1 || e.length) bad.push(`${u} ${r.status()} h1=${h1} ${e.join('; ')}`)
        await pg.close()
      }
      ok(`${tag} 8 pages load with one h1 and no script error`, bad.length === 0, bad.join(' | '))
      const pg = await c.newPage()
      await pg.goto(BASE + '/', { waitUntil: 'load' })
      await pg.locator('.site-header nav > a', { hasText: 'work' }).first().click()
      await pg.waitForURL('**/work/')
      ok(`${tag} header link navigates`, new URL(pg.url()).pathname === '/work/')
      const btns = pg.locator('.filters button')
      await btns.nth(1).click(); await pg.waitForTimeout(700)
      ok(`${tag} a /work filter narrows the cards`, (await btns.nth(1).getAttribute('aria-pressed')) === 'true' && (await pg.locator('.wcard:not([hidden])').count()) > 0)
      await pg.locator('.site-header a[hreflang="id"]').click()
      await pg.waitForURL('**/id/work/')
      ok(`${tag} language switch`, (await pg.evaluate(() => document.documentElement.lang)) === 'id')
      await pg.locator('body').press('`')
      await pg.waitForSelector('.term.open', { timeout: 8000 }).catch(() => {})
      ok(`${tag} terminal opens`, (await pg.locator('.term.open').count()) === 1)
      await c.close()
    }
    {
      const c = await eng.newContext({ viewport: { width: 390, height: 844 } })
      const pg = await c.newPage()
      const over = []
      for (const u of ['/', '/work/', '/notes/usdc-to-qris-indonesia/']) {
        await pg.goto(BASE + u, { waitUntil: 'load' }); await pg.waitForTimeout(400)
        if (await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) over.push(u)
      }
      ok(`${tag} no horizontal scroll at 390 px`, over.length === 0, over.join(', '))
      await pg.locator('.mnav-btn').click()
      ok(`${tag} phone menu opens`, await pg.locator('#mnav').isVisible())
      await c.close()
    }
    await eng.close()
  }

  const f = results.filter((r) => !r.pass)
  console.log(`\n${results.length - f.length}/${results.length} passed${f.length ? ', FAILED: ' + f.map((r) => r.name).join('; ') : ''}`)
  process.exit(f.length ? 1 : 0)
})()
