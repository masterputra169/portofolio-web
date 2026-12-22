export type Lang = 'en' | 'id'
export type L10n = Record<Lang, string>

export type Category = 'web3' | 'ml' | 'ai' | 'desktop' | 'fullstack' | 'tools' | 'research' | 'other'

export type Stat = { value: string; label: L10n }

/** A screenshot on a case study page; src is under /public */
export type Shot = { src: string; width: number; height: number; alt: L10n; caption: L10n }

export type CaseStudy = {
  overview: L10n
  problem: L10n
  approach: L10n
  broke: L10n
  results: L10n
}

export type CuratedProject = {
  slug: string
  /** GitHub repo name under masterputra169, when the project has a public repo */
  repo?: string
  title: string
  categories: Category[]
  journeys: Array<'crypto' | 'dev' | 'ai'>
  summary: L10n
  stats: Stat[]
  stack: string[]
  homepage?: string
  team?: L10n
  gallery?: Shot[]
  /** prepend a live stat: downloads of the repo's GitHub release binaries, read at build time */
  releaseDownloads?: boolean
  caseStudy: CaseStudy
}

export type Project = {
  slug: string
  title: string
  summary: L10n
  categories: Category[]
  journeys: Array<'crypto' | 'dev' | 'ai'>
  stats: Stat[]
  stack: string[]
  featured: boolean
  fork: boolean
  repoUrl?: string
  homepage?: string
  stars: number
  language?: string
  pushedAt?: string
  team?: L10n
  gallery?: Shot[]
  caseStudy?: CaseStudy
  readme?: L10n
}

/**
 * What a project card needs (home chain, /work grid). Client components get this, never the full Project:
 * the README HTML and case-study text would otherwise be shipped inside every page's data (it was 445 KB of
 * HTML on the home page and 600 KB on /work).
 */
export type ProjectCard = Omit<Project, 'readme' | 'caseStudy' | 'gallery' | 'team'> & { hasCase: boolean; hasReadme: boolean; cover?: { src: string; width: number; height: number } }
