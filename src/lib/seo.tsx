import fs from 'node:fs'
import nodePath from 'node:path'
import type { Metadata } from 'next'
import { versioned } from '@/lib/asset'
import type { Lang, Project } from '@/content/types'
import { CERTIFICATES, EXPERTISE, FAQ, SITE, SOCIALS } from '@/content/site'
import { href, t } from '@/content/i18n'

export const abs = (path: string) => `${SITE.url}${path}`

const BY: Record<Lang, string> = { en: 'A project by Timotius Kusuma Wardana Putra (masterputra).', id: 'Proyek Timotius Kusuma Wardana Putra (masterputra).' }

/**
 * A meta description search engines show whole: 50-160 characters (Bing flags anything outside 25-160).
 * Too long: keep whole sentences that fit, else cut at a word and add an ellipsis. Too short (a bare
 * GitHub description): add who made it.
 */
export function fitDescription(text: string, lang: Lang): string {
  let d = text.replace(/\s+/g, ' ').trim()
  if (d.length > 160) {
    const sentences = d.match(/[^.!?]+[.!?]+(\s|$)/g) ?? []
    let kept = ''
    for (const s of sentences) {
      if ((kept + s).trim().length > 160) break
      kept += s
    }
    d = kept.trim().length >= 50 ? kept.trim() : `${d.slice(0, 157).replace(/\s+\S*$/, '').replace(/[\s,;:·–-]+$/, '')}…`
  }
  if (d.length < 50) d = `${d.charAt(0).toUpperCase()}${d.slice(1).replace(/[\s.]+$/, '')}. ${BY[lang]}`.slice(0, 160)
  return d
}

/** Per-page metadata with canonical + hreflang alternates for both languages. */
/** The page's own share image when scripts/og-images.cjs made one (case studies, notes), else the site's. */
function shareImage(lang: Lang, path: string): string {
  const m = path.match(/^\/(work|notes)\/([a-z0-9-]+)\/$/)
  if (m) {
    const rel = `/og${lang === 'id' ? '/id' : ''}/${m[1]}/${m[2]}.jpg`
    if (fs.existsSync(nodePath.join(process.cwd(), 'public', rel))) return rel
  }
  return '/og.jpg'
}

export function pageMeta({ lang, path, title, description, noindex = false, type = 'profile' }: { lang: Lang; path: string; title?: string; description?: string; noindex?: boolean; type?: 'profile' | 'article' }): Metadata {
  const desc = fitDescription(description ?? t(SITE.metaDescription, lang), lang)
  const url = abs(href(lang, path))
  // versioned: LinkedIn, WhatsApp and X cache a share image by its URL, so a redrawn image needs a new one
  const image = abs(versioned(shareImage(lang, path)))
  return {
    title: title ?? { absolute: `${SITE.name} · ${t(SITE.role, lang)}` },
    description: desc,
    alternates: {
      canonical: url,
      languages: { en: abs(href('en', path)), id: abs(href('id', path)), 'x-default': abs(href('en', path)) },
      types: { 'application/rss+xml': [{ url: abs(href(lang, '/notes/rss.xml')), title: lang === 'en' ? 'Notes · masterputra.tech' : 'Catatan · masterputra.tech' }] },
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type,
      url,
      title: title ?? `${SITE.name} (${SITE.alias})`,
      description: desc,
      siteName: 'masterputra.tech',
      locale: lang === 'en' ? 'en_US' : 'id_ID',
      images: [{ url: image, width: 1200, height: 630, alt: title ?? SITE.name }],
    },
    twitter: { card: 'summary_large_image', site: '@masterputra6969', creator: '@masterputra6969', images: [image] },
  }
}

export function personJsonLd(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': abs('/#person'),
    name: SITE.name,
    alternateName: [SITE.alias, SITE.shortName],
    url: SITE.url,
    image: abs(SITE.photoJpg),
    jobTitle: t(SITE.role, lang),
    description: t(SITE.identity, lang),
    address: { '@type': 'PostalAddress', addressLocality: 'Kediri', addressRegion: 'East Java', addressCountry: 'ID' },
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Universitas Dian Nuswantoro' },
    memberOf: { '@type': 'Organization', name: 'Web3 Developer Jogja' },
    knowsAbout: [...EXPERTISE.shipping, 'Web3', 'Machine learning', 'Prediction markets', 'On-chain analytics'],
    sameAs: SOCIALS.map((s) => s.url),
    ...(SITE.email ? { email: `mailto:${SITE.email}` } : {}),
    hasCredential: CERTIFICATES.map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      name: c.title,
      credentialCategory: 'certificate',
      recognizedBy: { '@type': 'Organization', name: c.issuer },
      ...(c.verify ? { url: c.verify } : {}),
    })),
  }
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': abs('/#website'),
    url: SITE.url,
    name: 'masterputra.tech',
    inLanguage: ['en', 'id'],
    author: { '@id': abs('/#person') },
  }
}

export function faqJsonLd(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: t(f.q, lang), acceptedAnswer: { '@type': 'Answer', text: t(f.a, lang) } })),
  }
}

export function profilePageJsonLd(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: abs(href(lang, '/about/')),
    inLanguage: lang,
    // the Person written out here, not only referenced by @id: Google reads each JSON-LD block on its own,
    // so a bare reference showed an empty mainEntity in Search Console
    mainEntity: (({ '@context': _ctx, ...person }) => person)(personJsonLd(lang)),
    // the site's first commit, and this build; full date-times, since Google rejects a bare date here
    dateCreated: '2026-11-04T08:50:36Z',
    dateModified: process.env.NEXT_PUBLIC_BUILD_TIME,
  }
}

export function projectJsonLd(p: Project, lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': p.repoUrl ? 'SoftwareSourceCode' : 'CreativeWork',
    name: p.title,
    description: t(p.summary, lang),
    url: abs(href(lang, `/work/${p.slug}/`)),
    author: { '@id': abs('/#person') },
    ...(p.repoUrl ? { codeRepository: p.repoUrl } : {}),
    ...(p.language ? { programmingLanguage: p.language } : {}),
    keywords: p.stack.join(', '),
    inLanguage: lang,
  }
}

/** A note's date (YYYY-MM-DD) as an ISO 8601 date-time: midnight in Kediri (WIB, UTC+7), where it was written. */
const noteTime = (d: string) => `${d}T00:00:00+07:00`

export function noteJsonLd(n: { slug: string; date: string; title: Record<Lang, string>; description: Record<Lang, string>; tags: string[] }, lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: n.title[lang],
    description: n.description[lang],
    datePublished: noteTime(n.date),
    dateModified: noteTime(n.date),
    inLanguage: lang,
    keywords: n.tags.join(', '),
    url: abs(href(lang, `/notes/${n.slug}/`)),
    mainEntityOfPage: abs(href(lang, `/notes/${n.slug}/`)),
    author: { '@id': abs('/#person') },
    publisher: { '@id': abs('/#person') },
    image: abs(shareImage(lang, `/notes/${n.slug}/`)),
  }
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
