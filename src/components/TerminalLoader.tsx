'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { TERMINAL_EVENT } from './terminalEvents'

// The terminal (and the project data its commands print) is downloaded the first time someone opens it,
// not on every page load. Until then this loader only listens for the open button and the ` key.
const Terminal = dynamic(() => import('./Terminal').then((m) => m.Terminal), { ssr: false })

export function TerminalLoader() {
  const [wanted, setWanted] = useState(false)

  useEffect(() => {
    if (wanted) return
    const open = () => setWanted(true)
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === '`' || e.key === '~') {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener(TERMINAL_EVENT, open)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener(TERMINAL_EVENT, open)
      window.removeEventListener('keydown', onKey)
    }
  }, [wanted])

  return wanted ? <Terminal startOpen /> : null
}
