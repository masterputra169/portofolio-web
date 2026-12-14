/**
 * Counts a result figure up from 0 once (DESIGN.md, Gerak: "Angka hasil menghitung naik").
 * Only a plain quantity is animated: an optional prefix, one number (thousand separators and decimals
 * kept as written) and an optional suffix, e.g. "800+", "1,791", "20 Hz", "28/h", "6.3 MiB".
 * Versions ("v0.7.0"), dates, ranges and words ("MVP", "USDC") are left alone. The final text is
 * restored exactly, and screen readers get it from aria-label for the length of the count.
 */
const FIGURE = /^(\D{0,2}?)(\d{1,3}(?:[,.]\d{3})+|\d+(?:\.\d+)?)(\s?[+%]?\s?[A-Za-z/]{0,4}\+?)$/

export function countable(text: string): boolean {
  const t = text.trim()
  // a version, a date, a range or a year is not a quantity
  if (/^v\d|\d\.\d+\.\d|\d{4}-\d{2}|–|—|^(19|20)\d{2}$/.test(t)) return false
  return FIGURE.test(t)
}

export function countUp(el: HTMLElement, ms = 800): void {
  if (el.dataset.counted) return
  el.dataset.counted = '1'
  const final = el.textContent ?? ''
  const m = final.trim().match(FIGURE)
  if (!m || !countable(final)) return
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const [, pre, num, post] = m
  const sep = /\d[,]\d{3}/.test(num) ? ',' : /\d[.]\d{3}(?!\d)/.test(num) && !num.includes(',') && num.split('.').length > 2 ? '.' : ''
  const decimals = !sep && num.includes('.') ? num.split('.')[1].length : 0
  const target = Number(sep ? num.split(sep).join('') : num)
  if (!Number.isFinite(target) || target === 0) return
  const fmt = (v: number) => {
    const s = decimals ? v.toFixed(decimals) : String(Math.round(v))
    return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s
  }
  el.setAttribute('aria-label', final)
  const t0 = performance.now()
  const ease = (x: number) => 1 - Math.pow(1 - x, 3)
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / ms)
    el.textContent = p < 1 ? `${pre}${fmt(target * ease(p))}${post}` : final
    if (p < 1) requestAnimationFrame(step)
    else el.removeAttribute('aria-label')
  }
  el.textContent = `${pre}${fmt(0)}${post}`
  requestAnimationFrame(step)
}
