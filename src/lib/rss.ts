import { marked } from 'marked'
import type { Lang } from '@/content/types'
import { publishedNotes } from '@/content/notes'
import { SITE } from '@/content/site'
import { UI, href, t } from '@/content/i18n'
import { abs } from '@/lib/seo'

const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`
// relative links in a note become absolute, since a feed reader is not on this site
const absolute = (html: string) => html.replace(/(href|src)="\/(?!\/)/g, `$1="${SITE.url}/`)

/** RSS 2.0 feed of the published notes in one language, full text included. */
export function notesFeed(lang: Lang): Response {
  const notes = publishedNotes()
  const self = abs(href(lang, '/notes/rss.xml'))
  const items = notes
    .map((n) => {
      const url = abs(href(lang, `/notes/${n.slug}/`))
      const html = absolute(marked.parse(t(n.body, lang), { async: false, gfm: true }) as string)
      return `    <item>
      <title>${x(t(n.title, lang))}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${n.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${x(t(n.description, lang))}</description>
      <content:encoded>${cdata(html)}</content:encoded>
${n.tags.map((tag) => `      <category>${x(tag)}</category>`).join('\n')}
    </item>`
    })
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${x(`${t(UI.notesTitle, lang)} · ${SITE.name}`)}</title>
    <link>${abs(href(lang, '/notes/'))}</link>
    <atom:link href="${self}" rel="self" type="application/rss+xml"/>
    <description>${x(t(UI.notesLead, lang))}</description>
    <language>${lang === 'en' ? 'en' : 'id'}</language>
${notes[0] ? `    <lastBuildDate>${new Date(`${notes[0].date}T00:00:00Z`).toUTCString()}</lastBuildDate>\n` : ''}${items}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
