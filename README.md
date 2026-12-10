# masterputra.tech

Portfolio of **Timotius Kusuma Wardana Putra** (masterputra), Web3 developer from Kediri, Indonesia.

Static Next.js site: every page is exported to plain HTML at build time.

## What's inside

- **Genesis block**: the visitor's browser mines a real SHA-256 block (target `00000…`) in a Web Worker while the page is already readable; the hero shows the nonce counting up, then the hash. Every visitor gets a different genesis hash, also shown in the footer. The 3D scene loads after idle, only on devices with hardware WebGL (see `DESIGN.md`, performance budget).
- **three.js scene** (`src/scene/genesis.ts`): three GPU particle streams (crypto / developer / AI) braid into a chain of blocks. Blocks carry their real chained hashes on their faces and open up to reveal a glowing core as you scroll past their project. Bloom, RGB shift and particle turbulence react to scroll velocity.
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

## Deploy

Any static host works. On Cloudflare Pages: build command `npm run build`, output directory `out`, environment variable `GITHUB_TOKEN` (a fine-grained token with public-repo read access), then point `masterputra.tech` at the project.

### Cloudflare Workers (current setup)

The repo includes `wrangler.jsonc`, so Workers Builds can use the defaults: build command `npm run build`, deploy command `npx wrangler deploy`. Wrangler uploads `./out` as static assets; no server adapter is needed. `public/_headers` sets long-lived caching for hashed assets.
