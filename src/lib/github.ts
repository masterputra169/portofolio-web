import { CURATED } from '@/content/projects'
import { SITE } from '@/content/site'
import type { Category, Project, ProjectCard } from '@/content/types'
import { repoNote } from '@/content/repos'
import { renderReadme } from './markdown'

type Repo = {
  name: string
  full_name: string
  description: string | null
  html_url: string
  homepage: string | null
  fork: boolean
  archived: boolean
  private: boolean
  stargazers_count: number
  language: string | null
  topics?: string[]
  pushed_at: string
  default_branch: string
}

const API = 'https://api.github.com'
// Set when GitHub rejects GITHUB_TOKEN (expired or revoked: fine-grained tokens expire, 30 days by default).
// The build then carries on without it: public data needs no token, only a lower rate limit (60 requests an
// hour). Without this, an expired token silently emptied /work (it happened in December 2026).
let tokenRejected = false
const useToken = () => !!process.env.GITHUB_TOKEN && !tokenRejected
const headers = (accept = 'application/vnd.github+json'): HeadersInit => {
  const h: Record<string, string> = { Accept: accept, 'User-Agent': 'masterputra-tech-build', 'X-GitHub-Api-Version': '2022-11-28' }
  if (useToken()) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  return h
}

/** fetch from the GitHub API; on 401 with a token, drop the token for the rest of the build and retry once */
async function ghFetch(url: string, accept?: string): Promise<Response> {
  const res = await fetch(url, { headers: headers(accept), cache: 'force-cache' })
  if (res.status === 401 && useToken()) {
    tokenRejected = true
    console.warn('[github] GITHUB_TOKEN was rejected (401: expired or revoked); continuing without it. Renew it in the Cloudflare build variables.')
    return fetch(url, { headers: headers(accept), cache: 'force-cache' })
  }
  return res
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const res = await ghFetch(url)
    if (!res.ok) {
      // Visible in the build log: 403 with "rate limit remaining: 0" means the anonymous limit was hit.
      console.warn(`[github] ${res.status} ${res.statusText} for ${url} (rate limit remaining: ${res.headers.get('x-ratelimit-remaining') ?? '?'})`)
      return null
    }
    return (await res.json()) as T
  } catch (e) {
    console.warn(`[github] request failed for ${url}: ${(e as Error).message}`)
    return null
  }
}

async function getRaw(url: string): Promise<string | null> {
  try {
    const res = await ghFetch(url, 'application/vnd.github.raw+json')
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  }
}

/** a public file from raw.githubusercontent.com (no API headers, no rate limit) */
async function getPublicRaw(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'masterputra-tech-build' }, cache: 'force-cache' })
    return res.ok ? await res.text() : null
  } catch {
    return null
  }
}

const CATEGORY_TOPICS: Category[] = ['web3', 'ml', 'ai', 'desktop', 'fullstack', 'tools']
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function categoriesFrom(topics: string[]): Category[] {
  const c = CATEGORY_TOPICS.filter((k) => topics.includes(k))
  return c.length ? c : ['other']
}

let cache: Promise<Project[]> | null = null
let repoCount = 0

/** How many public, non-fork repos the profile has (0 when GitHub could not be read at build time). */
export async function getPublicRepoCount(): Promise<number> {
  await getProjects()
  return repoCount
}

/** All projects: curated case studies merged with every public repo on GitHub. */
type Release = { draft: boolean; assets: Array<{ name: string; download_count: number }> }

/**
 * Downloads of every asset of every published release, summed: the same total as the shields.io
 * "github/downloads/<repo>/total" badge in the repo's README (owner's choice, 17 Dec 2026, so the two never
 * disagree; checksum files count too). Read at build time; the daily rebuild keeps it current. null when
 * GitHub did not answer, so the stat is simply not shown.
 */
async function releaseDownloads(fullName: string): Promise<number | null> {
  const rels = await getJson<Release[]>(`${API}/repos/${fullName}/releases?per_page=100`)
  if (!rels) return null
  return rels
    .filter((r) => !r.draft)
    .flatMap((r) => r.assets)
    .reduce((n, a) => n + a.download_count, 0)
}

export function getProjects(): Promise<Project[]> {
  if (!cache) cache = load()
  return cache
}

async function load(): Promise<Project[]> {
  const user = SITE.githubUser
  const repos = (await getJson<Repo[]>(`${API}/users/${user}/repos?per_page=100&type=owner&sort=pushed`)) ?? []
  // own work only: public, not a fork, not hidden by a topic or by REPO_NOTES
  const own = repos.filter((r) => !r.private && !r.fork)
  repoCount = own.length
  const visible = own.filter((r) => !(r.topics ?? []).includes('portfolio-hide') && !repoNote(r.name)?.hide && r.name.toLowerCase() !== `${user}.github.io`)
  const byName = new Map(visible.map((r) => [r.name.toLowerCase(), r]))
  console.log(`[github] token: ${!process.env.GITHUB_TOKEN ? 'NOT set' : tokenRejected ? 'set but REJECTED (expired?)' : 'set'} · ${visible.length} public repos listed`)

  const readmeFor = async (repo: Repo) => {
    const base = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/`
    const [api, id] = await Promise.all([
      getRaw(`${API}/repos/${repo.full_name}/readme`),
      getRaw(`${API}/repos/${repo.full_name}/contents/README.id.md`),
    ])
    // raw.githubusercontent.com is outside the API rate limit: the fallback when the API refused (no token,
    // limit used up on a shared build machine). Without it every repo fell into the archive.
    const en = api ?? (await getPublicRaw(`${base}README.md`)) ?? (await getPublicRaw(`${base}readme.md`))
    if (!en && !id) return undefined
    const enHtml = en ? renderReadme(en, base, repo.html_url) : ''
    const idHtml = id ? renderReadme(id, base, repo.html_url) : enHtml
    return { en: enHtml || idHtml, id: idHtml }
  }

  const featured: Project[] = await Promise.all(
    CURATED.map(async (c) => {
      const repo = byName.get((c.repo ?? c.slug).toLowerCase())
      const downloads = c.releaseDownloads && repo ? await releaseDownloads(repo.full_name) : null
      if (c.releaseDownloads) console.log(`[github] ${c.slug}: ${downloads ?? 'unknown'} release downloads`)
      const stats = downloads
        ? [{ value: downloads.toLocaleString('en-US'), label: { en: 'downloads on GitHub', id: 'unduhan di GitHub' } }, ...c.stats]
        : c.stats
      return {
        slug: c.slug,
        title: c.title,
        summary: c.summary,
        categories: c.categories,
        journeys: c.journeys,
        stats,
        stack: c.stack,
        featured: true,
        fork: false,
        repoUrl: repo?.html_url ?? (c.repo ? `https://github.com/${user}/${c.repo}` : undefined),
        homepage: c.homepage ?? repo?.homepage ?? undefined,
        stars: repo?.stargazers_count ?? 0,
        language: repo?.language ?? undefined,
        pushedAt: repo?.pushed_at,
        team: c.team,
        gallery: c.gallery,
        caseStudy: c.caseStudy,
        readme: repo ? await readmeFor(repo) : undefined,
      }
    }),
  )

  const curatedRepos = new Set(CURATED.map((c) => (c.repo ?? c.slug).toLowerCase()))
  const usedSlugs = new Set(CURATED.map((c) => c.slug))
  const rest: Project[] = await Promise.all(
    visible
      .filter((r) => !curatedRepos.has(r.name.toLowerCase()))
      .map(async (r) => {
        let slug = slugify(r.name) || 'repo'
        while (usedSlugs.has(slug)) slug += '-repo'
        usedSlugs.add(slug)
        const topics = r.topics ?? []
        const desc = r.description ?? ''
        const note = repoNote(r.name)
        const fromTopics = categoriesFrom(topics)
        return {
          slug,
          title: r.name,
          summary: note?.summary ?? { en: desc, id: desc },
          // GitHub topics and REPO_NOTES both count; 'other' only when neither says anything
          categories: note ? [...new Set([...fromTopics.filter((c) => c !== 'other'), ...note.categories])] : fromTopics,
          journeys: [],
          stats: [],
          stack: [r.language, ...topics.filter((t) => !CATEGORY_TOPICS.includes(t as Category) && !t.startsWith('portfolio'))].filter(Boolean) as string[],
          featured: topics.includes('portfolio-featured') || !!note?.featured,
          fork: false,
          repoUrl: r.html_url,
          homepage: r.homepage || undefined,
          stars: r.stargazers_count,
          language: r.language ?? undefined,
          pushedAt: r.pushed_at,
          readme: await readmeFor(r),
        }
      }),
  )

  // featured repos (BookmarkMaster, MediaVault, …) right after the case studies; GitHub's push order otherwise
  rest.sort((a, b) => Number(b.featured) - Number(a.featured))
  return [...featured, ...rest]
}

/** the slim card data client components receive (see ProjectCard) */
export function toCard(p: Project): ProjectCard {
  const { readme, caseStudy, gallery, team: _team, ...rest } = p
  // a case study's card shows its first screenshot, or a render of its block when it has none
  const g = gallery?.[0]
  const cover = !caseStudy ? undefined : g ? { src: g.src, width: g.width, height: g.height } : { src: `/images/scene/${p.slug}.webp`, width: 960, height: 540 }
  return { ...rest, hasCase: !!caseStudy, hasReadme: !!readme, cover }
}

export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug)
}
