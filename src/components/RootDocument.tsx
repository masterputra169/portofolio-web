import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from 'next/font/google'
import { SmoothScroll } from '@/components/SmoothScroll'
import { TerminalLoader } from '@/components/TerminalLoader'
import { SITE } from '@/content/site'
import type { Lang } from '@/content/types'
import { JsonLd, personJsonLd, websiteJsonLd } from '@/lib/seo'
import '@/app/globals.css'

const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' })
// all three families are preloaded: measured, dropping the preload made the fonts arrive late at top priority
// and pushed first paint back (Lighthouse mobile FCP 0.8 s -> 1.5 s). Plex Sans 600 was never used.
const sans = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-sans', display: 'swap' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' })

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} · Full-stack & Web3 developer`, template: `%s · ${SITE.alias}` },
  description: SITE.metaDescription.en,
  applicationName: 'masterputra.tech',
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  keywords: ['Timotius Kusuma Wardana Putra', 'masterputra', 'Full-stack developer', 'Web3 developer', 'Kediri', 'Indonesia', 'Solana', 'Polymarket', 'XGBoost', 'Next.js'],
  icons: { icon: '/favicon.svg', apple: '/images/avatar.jpg' },
  robots: { index: true, follow: true },
}

export const rootViewport: Viewport = { themeColor: '#07080A', colorScheme: 'dark' }

/**
 * The <html> shell shared by the two root layouts, app/(en) and app/id. Each language has its own
 * root layout so the exported HTML carries the right `lang` straight from Next.js.
 */
export function RootDocument({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        {/* .js lets CSS hide what the intro reveals, from the first paint. If the app never hydrates
            (blocked or failed scripts), drop it after 15 s so the page falls back to its static layout.
            .vt-in marks a page that arrived by a view transition, so its title does not animate twice. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.hasAttribute('data-hydrated')){d.classList.remove('js');d.setAttribute('data-js-fallback','')}},15000);addEventListener('pagereveal',function(e){if(e.viewTransition)d.classList.add('vt-in')})",
          }}
        />
        <JsonLd data={websiteJsonLd()} />
        <JsonLd data={personJsonLd(lang)} />
        <SmoothScroll />
        {children}
        <TerminalLoader />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  )
}
