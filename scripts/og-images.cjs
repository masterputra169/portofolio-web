// Share images (1200x630) for every case study and note, drawn with the site's own fonts.
// Reads titles, numbers and screenshots from the built pages, so the images always match them.
//   npm run build && npx serve out -l 4173 &   (or wrangler dev)
//   BASE=http://localhost:4173 node scripts/og-images.cjs
// ONLY=work (or notes, or part of a path) draws just those.
// Writes public/og/{work,notes}/<slug>.jpg (English) and public/og/id/{work,notes}/<slug>.jpg; commit them.
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const BASE = process.env.BASE || 'http://localhost:4173'
const ONLY = process.env.ONLY || ''
const OUT = path.join(__dirname, '..', 'public', 'og')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function card({ eyebrow, title, lines, stats, shot, wide, footer }) {
  const size = title.length > 34 ? 64 : title.length > 22 ? 76 : 92
  const left = shot ? '640px' : '1072px'
  return `
<div id="og" style="position:fixed;inset:0;width:1200px;height:630px;background:#07080a;overflow:hidden;z-index:9999">
  <div style="position:absolute;inset:0;background:
    radial-gradient(90% 85% at 0% 100%, rgba(255,106,31,.13), rgba(255,106,31,.06) 30%, rgba(255,106,31,.02) 55%, transparent 75%),
    linear-gradient(90deg, rgba(236,235,227,.05) 1px, transparent 1px) 64px 0/96px 96px,
    linear-gradient(rgba(236,235,227,.05) 1px, transparent 1px) 0 30px/96px 96px"></div>
  ${shot ? `<div style="position:absolute;top:64px;right:-40px;width:520px;height:502px;border:1px solid #33343a;background:#0d0e11;box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden"><img src="${shot}" style="display:block;width:100%;height:100%;object-fit:cover;object-position:${wide ? '46% 40%' : 'left top'}"></div>
  <div style="position:absolute;top:0;bottom:0;left:560px;width:180px;background:linear-gradient(90deg,#07080a,rgba(7,8,10,0))"></div>` : ''}
  <div style="position:absolute;left:64px;top:56px;bottom:56px;width:${left};display:flex;flex-direction:column">
    <div style="font-family:var(--mono);font-size:17px;letter-spacing:.06em;color:#a19f97;white-space:nowrap;text-transform:uppercase">
      <span style="display:inline-block;width:34px;height:1px;background:#ff6a1f;vertical-align:middle;margin-right:12px"></span>${esc(eyebrow)}</div>
    <div style="font-family:var(--serif);font-size:${size}px;line-height:.95;letter-spacing:-.015em;color:#ecebe3;margin-top:34px">${esc(title)}</div>
    ${lines ? `<div style="font-family:var(--sans);font-size:22px;line-height:1.45;color:#c9c7bf;margin-top:26px;max-width:${shot ? 560 : 900}px">${esc(lines)}</div>` : ''}
    ${stats && stats.length ? `<div style="display:flex;gap:40px;margin-top:auto;margin-bottom:28px">${stats.map((s) => `<div><div style="font-family:var(--serif);font-size:48px;line-height:1;color:#ecebe3;white-space:nowrap">${esc(s.v)}</div><div style="font-family:var(--mono);font-size:14px;color:#a19f97;margin-top:8px;max-width:170px">${esc(s.l)}</div></div>`).join('')}</div>` : '<div style="margin-top:auto"></div>'}
    <div style="font-family:var(--mono);font-size:18px;color:#a19f97;white-space:nowrap"><span style="color:#ecebe3">${esc(footer)}</span> · <span style="color:#ff6a1f">masterputra.tech</span></div>
  </div>
</div>`
}

async function collect(page, listPath, selector) {
  await page.goto(BASE + listPath, { waitUntil: 'networkidle' })
  return [...new Set(await page.$$eval(selector, (as) => as.map((a) => new URL(a.href).pathname)))]
}

;(async () => {
  const b = await chromium.launch()
  // reduced motion: labels skip the hash-decode effect, so they are read as their final text
  const ctx = await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  let n = 0
  for (const lang of ['en', 'id']) {
    const pre = lang === 'en' ? '' : '/id'
    const work = await collect(page, `${pre}/work/`, 'a.wcard.case')
    const notes = await collect(page, `${pre}/notes/`, '.notes-list a')
    for (const p of [...work, ...notes].filter((x) => x.includes(ONLY))) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' })
      const data = await page.evaluate(() => {
        const q = (s) => document.querySelector(s)
        const isNote = !!q('article.note')
        return {
          isNote,
          eyebrow: (q('main .eyebrow')?.textContent || '').replace(/\s+/g, ' ').trim(),
          title: q('h1')?.textContent?.trim() || '',
          lead: q('.sec-lead')?.textContent?.trim() || '',
          stats: [...document.querySelectorAll('.stats.big > div')]
            .map((d) => ({ v: d.querySelector('b')?.textContent || '', l: d.querySelector('span')?.textContent || '' }))
            // the download count changes daily and an image cannot
            .filter((s) => !/GitHub/.test(s.l)).slice(0, 3),
          shot: q('.gallery img')?.getAttribute('src') || '',
        }
      })
      // no screenshot: the render of the project's own block
      if (!data.isNote && !data.shot && fs.existsSync(path.join(__dirname, '..', 'public', 'images', 'scene', `${p.split('/').at(-2)}.webp`))) data.shot = `/images/scene/${p.split('/').at(-2)}.webp`, data.wide = true
      const footer = 'Timotius Kusuma Wardana Putra'
      const html = data.isNote
        ? card({ eyebrow: data.eyebrow.replace(/^\/notes · /, lang === 'en' ? 'Note · ' : 'Catatan · '), title: data.title, lines: data.lead, footer })
        : card({ eyebrow: data.eyebrow, title: data.title, stats: data.stats, shot: data.shot, wide: data.wide, lines: data.shot ? '' : data.lead, footer })
      await page.evaluate((h) => { document.documentElement.classList.add('nogl'); document.body.innerHTML = h }, html)
      await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]))
      await page.waitForTimeout(250)
      const rel = p.replace(/^\/id\//, '/').replace(/\/$/, '')
      const file = path.join(OUT, lang === 'en' ? '' : 'id', rel + '.jpg')
      fs.mkdirSync(path.dirname(file), { recursive: true })
      await page.screenshot({ path: file, type: 'jpeg', quality: 84 })
      n++
      console.log(path.relative(process.cwd(), file))
    }
  }
  await b.close()
  console.log(`${n} images`)
})()
