import type { Category, L10n } from './types'

/**
 * Notes for public repos that are not curated case studies. Only public repos belong here: this file is public
 * too, so naming a private repo would publish it. The build reads every public, non-fork repo of
 * SITE.githubUser from the GitHub API; this map only adds what the API does not know: which filters a repo
 * belongs to, a clearer one-line summary, and whether it stays off the site. Keys are repo names, any case.
 * A repo missing from this map still appears, with its GitHub description and the "Other" category.
 */
export type RepoNote = { categories: Category[]; summary?: L10n; featured?: boolean; hide?: boolean }

export const REPO_NOTES: Record<string, RepoNote> = {
  // the GitHub profile README, not a project
  masterputra169: { categories: ['other'], hide: true },

  bookmarkmaster: {
    categories: ['desktop', 'ai'],
    featured: true,
    summary: {
      en: 'A local-first Windows app and stdio MCP server in pure Rust: turns saved TikTok, Instagram, X and WhatsApp bookmarks into a searchable AI library, with fact-checking and Obsidian sync.',
      id: 'Aplikasi Windows local-first dan server MCP stdio dalam Rust murni: mengubah bookmark TikTok, Instagram, X, dan WhatsApp jadi pustaka AI yang bisa dicari, dengan cek fakta dan sinkronisasi Obsidian.',
    },
  },
  mediavault: {
    categories: ['desktop', 'tools'],
    featured: true,
    summary: {
      en: 'A single-binary Windows downloader and media player in 100% Rust for public videos, audio and photos from seven platforms, with no yt-dlp, FFmpeg or WebView.',
      id: 'Downloader dan pemutar media Windows satu file dalam 100% Rust untuk video, audio, dan foto publik dari tujuh platform, tanpa yt-dlp, FFmpeg, atau WebView.',
    },
  },
  'alphabot-auto-entry': { categories: ['web3', 'ai', 'tools'], featured: true },
  'polymarket-hybrid-bot': { categories: ['ml', 'web3'] },
  'robinhood-arbitrage-bot': { categories: ['web3', 'ml'] },
  'simple-web3-web': { categories: ['web3', 'fullstack'] },
  'portofolio-web': { categories: ['fullstack'] },
  'jurnalisme-damai': { categories: ['fullstack'] },
  'crypto-suite': { categories: ['fullstack', 'tools'] },
  'cryptography-website': { categories: ['fullstack', 'tools'] },
  'financial-management': { categories: ['fullstack'] },
  'catatan-keuangan-pribadi': { categories: ['fullstack'] },
}

export const repoNote = (name: string): RepoNote | undefined => REPO_NOTES[name.toLowerCase()]
