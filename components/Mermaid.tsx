'use client'

import { useEffect, useRef } from 'react'

type MermaidProps = {
  code: string
  className?: string
  theme?: 'default' | 'dark' | 'neutral'
}

export default function Mermaid({ code, className, theme = 'default' }: MermaidProps) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let isMounted = true
    const render = async () => {
      const mermaid = (await import('mermaid')).default
      mermaid.initialize({ startOnLoad: false, theme })
      if (!isMounted || !ref.current) return
      const id = 'mmd_' + Math.random().toString(36).slice(2)
      try {
        const { svg } = await mermaid.render(id, code)
        if (ref.current) ref.current.innerHTML = svg
      } catch (e) {
        if (ref.current) ref.current.innerHTML = `<pre style="white-space:pre-wrap">${escapeHtml(String(e))}</pre>`
      }
    }
    render()
    return () => {
      isMounted = false
      if (ref.current) ref.current.innerHTML = ''
    }
  }, [code, theme])

  return <div ref={ref} className={className} />
}

function escapeHtml(input: string) {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}
