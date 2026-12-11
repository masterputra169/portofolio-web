/// <reference lib="webworker" />
import { mineFast } from './powFast'

/**
 * One share of the proof-of-work search: receives { data, zeroBits, start, stride, budgetMs },
 * posts { tick } about every 50 ms and { result } once (found, or the lowest hash when time ran out).
 */
self.onmessage = (e: MessageEvent<{ data: string; zeroBits: number; start: number; stride: number; budgetMs: number }>) => {
  const { data, ...opts } = e.data
  const result = mineFast(data, { ...opts, onTick: (tick) => self.postMessage({ tick }) })
  self.postMessage({ result })
}
