import { NotesView } from '@/views/Views'
import { pageMeta } from '@/lib/seo'
import { UI, t } from '@/content/i18n'
import { publishedNotes } from '@/content/notes'

// an empty list is not a page worth indexing: it stays noindex until the first note is published
export const metadata = pageMeta({ lang: 'en', path: '/notes/', title: t(UI.notesTitle, 'en'), description: t(UI.notesLead, 'en'), noindex: publishedNotes().length === 0 })

export default function Page() {
  return <NotesView lang="en" />
}
