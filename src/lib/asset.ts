import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const cache = new Map<string, string>()

/**
 * A /public file's URL with a short hash of its content (`/cv-en.pdf?v=1a2b3c4d`), computed at build time.
 * Files under /images, /certificates and the CV are cached by browsers for days under one fixed name, so a
 * replaced file kept showing the old copy; with the hash in the URL a new file is a new URL. Server-only.
 */
export function versioned(url: string): string {
  const hit = cache.get(url)
  if (hit) return hit
  let out = url
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), 'public', url))
    out = `${url}?v=${createHash('sha256').update(buf).digest('hex').slice(0, 8)}`
  } catch {
    // a missing file keeps its plain URL; the page still renders
  }
  cache.set(url, out)
  return out
}
