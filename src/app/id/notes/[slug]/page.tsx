import type { Metadata } from 'next'
import { NoteView, noteSlugs } from '@/views/Views'
import { pageMeta } from '@/lib/seo'
import { getNote } from '@/content/notes'

export const dynamicParams = false

export function generateStaticParams() {
  return noteSlugs()
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const n = getNote(slug)
  return pageMeta({ lang: 'id', path: `/notes/${slug}/`, title: n?.title.id, description: n?.description.id, noindex: !n || n.draft, type: 'article' })
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <NoteView lang="id" slug={slug} />
}
