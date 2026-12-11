import { mine, type MineResult, type MineTick } from './pow'
import type { FastResult, FastTick } from './powFast'

/**
 * Mines in Web Workers so the search never blocks the page (input, painting, the 3D scene). The nonce space is
 * split across up to four workers (worker i tries i, i + n, i + 2n…), each running the specialised SHA-256 in
 * powFast.ts; the first to meet the target wins and the others stop. Same hash, same target as `mine()`, which
 * stays as the fallback when workers are unavailable or fail.
 */
export function mineOffThread(data: string, opts: { prefix?: string; budgetMs?: number; onTick?: (t: MineTick) => void } = {}): Promise<MineResult> {
  const { onTick } = opts
  const prefix = opts.prefix ?? '0000'
  const budgetMs = opts.budgetMs ?? 3600
  if (typeof Worker === 'undefined' || !/^0+$/.test(prefix)) return mine(data, opts)
  const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1))
  const t0 = performance.now()

  return new Promise((resolve) => {
    const workers: Worker[] = []
    const hashes = new Array<number>(n).fill(0)
    const results: FastResult[] = []
    let best = 'f'.repeat(64)
    let done = false
    let lastTick = t0
    let lastTotal = 0

    const finish = (r: MineResult) => {
      if (done) return
      done = true
      workers.forEach((w) => w.terminate())
      resolve(r)
    }
    const fallback = () => {
      if (done) return
      done = true
      workers.forEach((w) => w.terminate())
      resolve(mine(data, opts))
    }

    try {
      for (let i = 0; i < n; i++) {
        const w = new Worker(new URL('./pow.worker.ts', import.meta.url), { type: 'module' })
        w.onmessage = (e: MessageEvent<{ tick?: FastTick; result?: FastResult }>) => {
          if (done) return
          if (e.data.tick) {
            hashes[i] = e.data.tick.hashes
            if (e.data.tick.best < best) best = e.data.tick.best
            const now = performance.now()
            const total = hashes.reduce((a, b) => a + b, 0)
            if (now - lastTick > 40) {
              onTick?.({ nonce: total, best, rate: Math.round((total - lastTotal) / ((now - lastTick) / 1000)), progress: (now - t0) / budgetMs })
              lastTick = now
              lastTotal = total
            }
          }
          const r = e.data.result
          if (r) {
            if (r.found) return finish({ nonce: r.nonce, hash: r.hash, ms: performance.now() - t0 })
            results.push(r)
            // every worker ran out of time without meeting the target: keep the lowest hash any of them saw
            if (results.length === n) {
              const low = results.reduce((a, b) => (b.hash < a.hash ? b : a))
              finish({ nonce: low.nonce, hash: low.hash, ms: performance.now() - t0 })
            }
          }
        }
        w.onerror = fallback
        workers.push(w)
      }
    } catch {
      fallback()
      return
    }
    workers.forEach((w, i) => w.postMessage({ data, zeroBits: prefix.length * 4, start: i, stride: n, budgetMs }))
  })
}
