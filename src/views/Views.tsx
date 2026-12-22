import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Category, Lang, Project } from '@/content/types'
import { ABOUT, FAQ, SITE, SOCIALS } from '@/content/site'
import { UI, href, t } from '@/content/i18n'
import { getProjects, getPublicRepoCount, toCard } from '@/lib/github'
import { JsonLd, faqJsonLd, noteJsonLd, profilePageJsonLd, projectJsonLd } from '@/lib/seo'
import { NOTES, getNote, publishedNotes } from '@/content/notes'
import { marked } from 'marked'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { XProfileBadge, XProfileDialog } from '@/components/XProfile'
import { HeroGenesis } from '@/components/home/HeroGenesis'
import { ChainSection } from '@/components/home/ChainSection'
import { Journeys } from '@/components/home/Journeys'
import { Certificates, Experience, Expertise } from '@/components/home/Sections'
import { Outro } from '@/components/home/Outro'
import { RevealGroup, RevealText } from '@/components/motion/Reveal'
import { WorkGrid } from '@/components/work/WorkGrid'
import { Ambient } from '@/components/motion/Ambient'
import { versioned } from '@/lib/asset'

function Page({ lang, children, home = false }: { lang: Lang; children: ReactNode; home?: boolean }) {
  return (
    <div lang={lang} className={home ? 'page page-home' : 'page'}>
      <a className="skip" href="#main">{lang === 'en' ? 'Skip to content' : 'Langsung ke konten'}</a>
      <Header lang={lang} hidden={home} notes={publishedNotes().length > 0} />
      <main id="main">{children}</main>
      <Footer lang={lang} />
      <XProfileDialog lang={lang} />
      <Ambient />
    </div>
  )
}

/** The lane a project's block is lit in: the same mapping as the category colour in its panel. */
const laneOf = (c: Category) => (c === 'web3' ? 'crypto' : c === 'ml' || c === 'ai' || c === 'research' ? 'ai' : 'dev') as 'crypto' | 'ai' | 'dev'

export async function HomeView({ lang }: { lang: Lang }) {
  const studies = (await getProjects()).filter((p) => p.caseStudy)
  // what the 3D chain needs: a name, a lane and the project's own picture
  const chain = studies.map((p) => ({ title: p.title, lane: laneOf(p.categories[0]), shot: p.gallery?.[0] && { src: p.gallery[0].src, width: p.gallery[0].width, height: p.gallery[0].height } }))
  return (
    <Page lang={lang} home>
      <HeroGenesis lang={lang} projects={chain} />
      <ChainSection lang={lang} projects={studies.map(toCard)} />
      <div className="solid">
        <Journeys lang={lang} />
        <Expertise lang={lang} />
        <Experience lang={lang} />
        <Certificates lang={lang} />
        <LatestNotes lang={lang} />
      </div>
      <Outro lang={lang} />
    </Page>
  )
}

export async function WorkView({ lang }: { lang: Lang }) {
  const projects = await getProjects()
  return (
    <Page lang={lang}>
      <section className="section page-head">
        <span className="eyebrow">/work</span>
        <RevealText as="h1" lift className="page-title">{t(UI.workTitle, lang)}</RevealText>
        <p className="sec-lead">{t(UI.workLead, lang)}</p>
      </section>
      <WorkGrid lang={lang} projects={projects.map(toCard)} />
    </Page>
  )
}

export async function CaseStudyView({ lang, slug }: { lang: Lang; slug: string }) {
  const projects = await getProjects()
  const idx = projects.findIndex((p) => p.slug === slug)
  const p = projects[idx] as Project
  const next = projects[(idx + 1) % projects.length]
  const cs = p.caseStudy
  const sections = cs
    ? ([['overview', cs.overview], ['problem', cs.problem], ['approach', cs.approach], ['broke', cs.broke], ['results', cs.results]] as const)
    : []
  return (
    <Page lang={lang}>
      <JsonLd data={projectJsonLd(p, lang)} />
      <article className="case">
        <header className="section case-head">
          <span className="eyebrow">block #{idx + 1} · {p.categories.map((c) => t(UI.categories[c], lang)).join(' · ')}{p.fork ? ` · ${t(UI.fork, lang)}` : ''}</span>
          <RevealText as="h1" lift className="page-title" style={{ viewTransitionName: `t-${p.slug}` }}>{p.title}</RevealText>
          {t(p.summary, lang) ? <p className="sec-lead">{t(p.summary, lang)}</p> : null}
          {p.team ? <p className="case-team">{t(p.team, lang)}</p> : null}
          <div className="case-links">
            {p.repoUrl ? <a className="cta" href={p.repoUrl} target="_blank" rel="noopener">{t(UI.onGithub, lang)} ↗</a> : null}
            {p.homepage ? <a className="cta" href={p.homepage} target="_blank" rel="noopener">{t(UI.liveSite, lang)} ↗</a> : null}
          </div>
          {p.stats.length ? (
            <div className="stats big">
              {p.stats.map((s) => <div key={s.value + s.label.en}><b>{s.value}</b><span>{t(s.label, lang)}</span></div>)}
            </div>
          ) : null}
          {p.stack.length ? <ul className="chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul> : null}
        </header>
        {p.gallery?.length ? (
          <section className="section gallery" aria-labelledby="shots">
            <h2 id="shots">{t(UI.screens, lang)}</h2>
            {p.gallery.map((g, i) => (
              <figure key={g.src} className={g.height > g.width ? 'tall' : 'wide'}>
                <a href={g.src} target="_blank" rel="noopener">
                  <img src={g.src} alt={t(g.alt, lang)} width={g.width} height={g.height} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async" />
                </a>
                <figcaption>{t(g.caption, lang)}</figcaption>
              </figure>
            ))}
          </section>
        ) : null}
        {sections.length ? (
          <RevealGroup className="section case-body">
            {sections.map(([k, v]) => (
              <section key={k} className="rv case-sec">
                <h2>{t(UI[k], lang)}</h2>
                <p>{t(v, lang)}</p>
              </section>
            ))}
          </RevealGroup>
        ) : null}
        {/* a written case study replaces the README (which can be 100 KB of HTML): it stays one click away on GitHub */}
        {p.readme && !cs ? (
          <section className="section readme">
            <h2 className="readme-title">{t(UI.fromReadme, lang)}</h2>
            <div className="prose" dangerouslySetInnerHTML={{ __html: t(p.readme, lang) }} />
          </section>
        ) : null}
        {p.readme && cs && p.repoUrl ? (
          <section className="section readme">
            <p className="readme-title"><a href={`${p.repoUrl}#readme`} target="_blank" rel="noopener">{t(UI.fullReadme, lang)} ↗</a></p>
          </section>
        ) : null}
        {next && next.slug !== p.slug ? (
          // a plain link: a full navigation, so the browser can morph this title into the next page's (view transition)
          <a className="next-block" href={href(lang, `/work/${next.slug}/`)}>
            <span>{t(UI.next, lang)}</span>
            <b style={{ viewTransitionName: `t-${next.slug}` }}>{next.title}</b>
          </a>
        ) : null}
      </article>
    </Page>
  )
}

export async function AboutView({ lang }: { lang: Lang }) {
  // 'repos' in ABOUT.glance is the live count of public, non-fork repos (dropped if GitHub was unreachable at build)
  const repoCount = await getPublicRepoCount()
  const glance = ABOUT.glance.filter((g) => g.value !== 'repos' || repoCount > 0)
  return (
    <Page lang={lang}>
      <JsonLd data={profilePageJsonLd(lang)} />
      <JsonLd data={faqJsonLd(lang)} />
      <section className="section about">
        <div className="about-text about-intro">
          <span className="eyebrow">/about</span>
          <RevealText as="h1" lift className="page-title">{SITE.name}</RevealText>
          <p className="about-lead">{t(ABOUT.lead, lang)}</p>
          <p className="now"><span className="dot" aria-hidden="true" />{t(SITE.status, lang)}</p>
        </div>
        <div className="about-photo">
          <figure className="about-pic">
            <picture>
              <source srcSet={SITE.photo} type="image/webp" />
              <img src={SITE.photoJpg} alt={SITE.name} width={1200} height={1226} loading="eager" fetchPriority="high" />
            </picture>
            <figcaption>{lang === 'en' ? 'Timotius in East Java.' : 'Timotius di Jawa Timur.'}</figcaption>
          </figure>
          <XProfileBadge lang={lang} />
        </div>
        <div className="about-text about-more">
          <p>{t(ABOUT.story, lang)}</p>
          <div className="about-actions">
            {SITE.email ? <a className="cta p" href={`mailto:${SITE.email}`}>{t(UI.emailMe, lang)} ↗</a> : null}
            {SITE.cv ? <Link prefetch={false} className="cta" href={href(lang, '/cv/')}>{t(UI.cv, lang)}</Link> : null}
          </div>
          <dl className="glance" aria-label={t(UI.atAGlance, lang)}>
            {glance.map((g) => (
              <div key={g.label.en}>
                <dt>{g.value === 'repos' ? repoCount : typeof g.value === 'string' ? g.value : t(g.value, lang)}</dt>
                <dd>{t(g.label, lang)}</dd>
              </div>
            ))}
          </dl>
          <div className="soc-inline">
            <span className="soc-inline-label">{t(UI.elsewhere, lang)}</span>
            <ul>
              {SITE.email ? <li><a href={`mailto:${SITE.email}`}><span>{t(UI.email, lang)}</span> {SITE.email}</a></li> : null}
              {SOCIALS.map((s) => <li key={s.key}><a href={s.url} target="_blank" rel="me noopener"><span>{s.label}</span> {s.handle} ↗</a></li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className="section faq">
        <RevealText className="sec-title">{t(UI.faqTitle, lang)}</RevealText>
        <RevealGroup className="faq-list">
          {FAQ.map((f) => (
            <details key={f.q.en} className="rv">
              <summary>{t(f.q, lang)}</summary>
              <p>{t(f.a, lang)}</p>
            </details>
          ))}
        </RevealGroup>
      </section>
    </Page>
  )
}

export function JourneyView({ lang }: { lang: Lang }) {
  return (
    <Page lang={lang}>
      <section className="section page-head">
        <span className="eyebrow">/journey</span>
        <RevealText as="h1" lift className="page-title">{t(UI.journeysTitle, lang)}</RevealText>
        <p className="sec-lead">{t(UI.journeysLead, lang)}</p>
      </section>
      <Journeys lang={lang} showTitle={false} />
    </Page>
  )
}

export function CvView({ lang }: { lang: Lang }) {
  const cv = SITE.cv
  if (!cv) return null
  const mine = cv[lang]
  const other: Lang = lang === 'en' ? 'id' : 'en'
  return (
    <Page lang={lang}>
      <section className="section page-head">
        <span className="eyebrow">/cv · {mine.name}</span>
        <RevealText as="h1" lift className="page-title">{t(UI.cvTitle, lang)}</RevealText>
        <p className="sec-lead">{t(UI.cvLead, lang)}</p>
        <div className="case-links">
          <a className="cta p" href={versioned(mine.url)} target="_blank" rel="noopener" type="application/pdf">{t(UI.openPdf, lang)} ↗</a>
          <a className="cta" href={versioned(mine.url)} download={mine.file}>{t(UI.downloadPdf, lang)} ↓</a>
          <Link prefetch={false} className="cta" href={href(other, '/cv/')} hrefLang={other} lang={other}>{t(UI.cvOther, lang)}</Link>
        </div>
      </section>
      <section className="section cv-pages" aria-label={t(UI.cvTitle, lang)}>
        {Array.from({ length: mine.pages }, (_, i) => (
          <a key={i} href={versioned(mine.url)} target="_blank" rel="noopener" className="cv-page">
            <img
              src={versioned(`/images/cv/cv-${lang}-${i + 1}.webp`)}
              alt={`${t(UI.cvPage, lang)} ${i + 1} / ${mine.pages}`}
              width={1241}
              height={1754}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'auto'}
              decoding="async"
            />
          </a>
        ))}
      </section>
    </Page>
  )
}

export function CertificatesView({ lang }: { lang: Lang }) {
  return (
    <Page lang={lang}>
      <section className="section page-head">
        <span className="eyebrow">/certificates</span>
        <RevealText as="h1" lift className="page-title">{t(UI.certsTitle, lang)}</RevealText>
      </section>
      <Certificates lang={lang} all />
    </Page>
  )
}

/** BLOCK #7 on the home page: the three newest notes, as the same ledger list as /notes/. */
function LatestNotes({ lang }: { lang: Lang }) {
  const notes = publishedNotes().slice(0, 3)
  if (!notes.length) return null
  return (
    <section className="section notes-list home-notes" id="notes">
      <div className="sec-head">
        <span className="eyebrow">BLOCK #7</span>
        <RevealText className="sec-title">{t(UI.notesTitle, lang)}</RevealText>
      </div>
      <ol>
        {notes.map((n) => (
          <li key={n.slug}>
            <Link prefetch={false} href={href(lang, `/notes/${n.slug}/`)}>
              <time dateTime={n.date}>{fmtDate(n.date, lang)}</time>
              <b>{t(n.title, lang)}</b>
              <span>{t(n.description, lang)}</span>
            </Link>
          </li>
        ))}
      </ol>
      <Link prefetch={false} className="more" href={href(lang, '/notes/')}>{t(UI.allNotes, lang)}</Link>
    </section>
  )
}

const readMinutes = (md: string) => Math.max(1, Math.round(md.split(/\s+/).length / 220))
const fmtDate = (d: string, lang: Lang) => new Date(`${d}T00:00:00Z`).toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function NotesView({ lang }: { lang: Lang }) {
  const notes = publishedNotes()
  return (
    <Page lang={lang}>
      <section className="section page-head">
        <span className="eyebrow">/notes</span>
        <RevealText as="h1" lift className="page-title">{t(UI.notesTitle, lang)}</RevealText>
        <p className="sec-lead">{t(UI.notesLead, lang)}</p>
      </section>
      <section className="section notes-list">
        {notes.length ? (
          <ol>
            {notes.map((n) => (
              <li key={n.slug}>
                <Link prefetch={false} href={href(lang, `/notes/${n.slug}/`)}>
                  <time dateTime={n.date}>{fmtDate(n.date, lang)}</time>
                  <b>{t(n.title, lang)}</b>
                  <span>{t(n.description, lang)}</span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="sec-lead">{t(UI.notesEmpty, lang)}</p>
        )}
      </section>
    </Page>
  )
}

export function NoteView({ lang, slug }: { lang: Lang; slug: string }) {
  const n = getNote(slug)
  if (!n) return null
  const md = t(n.body, lang)
  const html = marked.parse(md, { async: false, gfm: true }) as string
  return (
    <Page lang={lang}>
      <JsonLd data={noteJsonLd(n, lang)} />
      <article className="note">
        <header className="section page-head">
          <span className="eyebrow">/notes · <time dateTime={n.date}>{fmtDate(n.date, lang)}</time> · {readMinutes(md)} {t(UI.minRead, lang)}</span>
          {n.draft ? <p className="note-draft" role="note">{t(UI.noteDraft, lang)}</p> : null}
          <RevealText as="h1" lift className="page-title">{t(n.title, lang)}</RevealText>
          <p className="sec-lead">{t(n.description, lang)}</p>
        </header>
        <div className="section note-body">
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          {publishedNotes().length ? <p className="note-more"><Link prefetch={false} href={href(lang, '/notes/')}>{t(UI.allNotes, lang)}</Link></p> : null}
        </div>
      </article>
    </Page>
  )
}

export const noteSlugs = () => NOTES.map((n) => ({ slug: n.slug }))

