# masterputra.tech

Portfolio of **Timotius Kusuma Wardana Putra** (masterputra), Web3 developer from Kediri, Indonesia.

Static Next.js site: every page is exported to plain HTML at build time.

## What's inside

- **Genesis block**: the visitor's browser mines a real SHA-256 block (target `00000…`) in a Web Worker while the page is already readable; the hero shows the nonce counting up, then the hash. Every visitor gets a different genesis hash, also shown in the footer. The 3D scene loads after idle, only on devices with hardware WebGL (see `DESIGN.md`, performance budget).
- **three.js scene** (`src/scene/genesis.ts`, `src/scene/shaders.ts`): three streams of hex digits (crypto / developer / AI) flow into the genesis block, which lights up when the visitor's browser finds its hash. Each project is an obsidian block carrying its real chained hash; the one on screen opens and projects that project's own screenshot. Adaptive quality steps down on slow GPUs, and devices without one get stills rendered from the same scene (`public/images/scene/`).
- **GSAP**: a single intro timeline, a pinned ScrollTrigger narrative through the featured projects, SplitText headline reveals, DrawSVG journey lanes, a velocity-skewed stack marquee, and Flip-animated filters on `/work`. Smooth scrolling with Lenis.
- **Terminal**: press `` ` `` (or the `>_ terminal` button). Try `help`, `whoami`, `ls`, `cat sapux`, `mine`.
- **English by default, Indonesian under `/id/`.**
- **SEO & GEO**: canonical + hreflang, JSON-LD (Person, WebSite, ProfilePage, FAQPage, SoftwareSourceCode), `sitemap.xml`, `robots.txt` that welcomes every crawler including AI assistants, and `llms.txt`.

## Content

| What | Where |
| --- | --- |
| Name, tagline, socials, current arcs, expertise, experience, certificates, FAQ | `src/content/site.ts` |
| Journeys (crypto / developer / AI explorer) | `src/content/journeys.ts` |
| Featured case studies | `src/content/projects.ts` |
| UI strings (EN / ID) | `src/content/i18n.ts` |

### Projects come from GitHub

Every **public repo** on `github.com/masterputra169` shows up on `/work` automatically at build time (forks are labelled). Repos with a README get their own page; the README is rendered as part of the case study.

| Repo topic | Effect |
| --- | --- |
| `portfolio-featured` | listed as featured |
| `web3`, `ml`, `fullstack`, `tools` | category filter (no topic → "Other") |
| `portfolio-hide` | hidden from the site |

Optional `README.id.md` in a repo is used for the Indonesian page. A GitHub Action rebuilds the site every Monday so new repos appear on their own.

### To do

- Fill in milestone years in `src/content/journeys.ts`.

The CV comes in two languages, `public/cv-en.pdf` and `public/cv-id.pdf` (`SITE.cv`); each page offers the one in its own language. Replace the files to update them.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
```

Set `GITHUB_TOKEN` when building locally to avoid GitHub's unauthenticated rate limit.

### Notes

Articles live in `src/content/notes.ts` (Markdown, EN and ID). A note with `draft: true` is built at `/notes/<slug>/` for review but is `noindex` and kept out of the sitemap, `/notes/` and the header; set it to `false` to publish (and add it to `public/llms.txt`).

Notes also publish as RSS at `/notes/rss.xml` and `/id/notes/rss.xml` (full text).

### Share images

Each case study and note has its own 1200×630 image in `public/og/` (`public/og/id/` for Indonesian), drawn from the built pages with the site's fonts. After changing a title, numbers or screenshots, rebuild, serve `./out`, run `BASE=http://localhost:4173 npm run og` and commit the images. Pages without one use `og.jpg`.

### End-to-end tests

`e2e/site.e2e.cjs` runs about 90 Playwright checks: every page and internal link, the terminal, pop-ups, filters, the chain, phone layouts, axe (WCAG 2.2 AA) and the draft rules for notes. CI runs it on every push against the build served by `wrangler dev`. Locally:

```bash
npm run build
npm install --no-save playwright axe-core && npx playwright install chromium
npx wrangler dev --port 8787 &        # serves ./out like Cloudflare does
BASE=http://127.0.0.1:8787 npm run test:e2e
```

CI also runs a smoke pass in Firefox and WebKit (`SMOKE_BROWSERS=firefox,webkit`).

## Deploy

Any static host works. On Cloudflare Pages: build command `npm run build`, output directory `out`, environment variable `GITHUB_TOKEN` (a fine-grained token with public-repo read access), then point `masterputra.tech` at the project.

### Cloudflare Workers (current setup)

**Daily refresh.** `.github/workflows/build.yml` runs every day at 01:17 UTC: it builds with the latest GitHub data, runs the Playwright suite, and only then calls a Cloudflare Deploy Hook so Workers Builds redeploys `main`. One-time setup: in the Cloudflare dashboard open Workers & Pages → `portofolio-web` → Settings → Builds → Deploy Hooks, create a hook for the `main` branch, copy its URL, and save it in GitHub as the repository secret `CLOUDFLARE_DEPLOY_HOOK` (Settings → Secrets and variables → Actions). Without the secret the job only prints a notice. *Run workflow* on the Actions tab triggers it by hand.

The repo includes `wrangler.jsonc`, so Workers Builds can use the defaults: build command `npm run build`, deploy command `npx wrangler deploy`. Wrangler uploads `./out` as static assets; no server adapter is needed. `public/_headers` sets long-lived caching for hashed assets.
