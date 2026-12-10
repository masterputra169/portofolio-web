import { marked } from 'marked'

const ABS = /^(?:[a-z]+:)?\/\//i

/** Render a repo README to HTML and make relative links/images absolute. */
export function renderReadme(md: string, rawBase: string, repoUrl: string): string {
  const html = marked.parse(md, { async: false, gfm: true }) as string
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    // code blocks scroll sideways: focusable, so keyboard users can scroll them too (axe scrollable-region-focusable)
    .replace(/<pre>/g, '<pre tabindex="0">')
    // the page already has its h1 (the project title): a README's headings move one level down
    .replace(/<(\/?)h([1-6])(?=[\s>])/gi, (_m, close: string, n: string) => `<${close}h${Math.min(Number(n) + 1, 6)}`)
    .replace(/(<img[^>]+src=")([^"]+)"/gi, (_m, pre: string, src: string) => `${pre}${ABS.test(src) || src.startsWith('data:') ? src : rawBase + src.replace(/^\.?\//, '')}" loading="lazy"`)
    .replace(/(<a[^>]+href=")([^"#][^"]*)"/gi, (_m, pre: string, url: string) =>
      `${pre}${ABS.test(url) || url.startsWith('mailto:') ? url : `${repoUrl}/blob/HEAD/${url.replace(/^\.?\//, '')}`}"`,
    )
}
