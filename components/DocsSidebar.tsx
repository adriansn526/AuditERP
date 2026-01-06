'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMemo, useState } from 'react'

const links = [
  { href: '/docs', label: 'Introducere' },
  { href: '/docs/architecture', label: 'Arhitectură' },
  { href: '/docs/dev-setup', label: 'Dev Setup & MSW' },
  { href: '/docs/api', label: 'API intern' },
  { href: '/docs/ops', label: 'Operare (NGINX & PM2)' },
  { href: '/docs/security', label: 'Securitate' },
  { href: '/docs/adr/erpnext-sor', label: 'ADR: ERPNext SOR' },
  { href: '/docs/contributing', label: 'Contributing' },
]

export default function DocsSidebar() {
  const pathname = usePathname()
  const [q, setQ] = useState('')
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return links
    return links.filter((l) => l.label.toLowerCase().includes(s))
  }, [q])

  return (
    <aside className="sticky top-20 h-[calc(100vh-6rem)] overflow-auto pr-4">
      <div className="mb-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Caută în docs..."
          className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/60 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>
      <nav className="space-y-1">
        {filtered.map((l) => {
          const active = pathname === l.href
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`block rounded-md px-3 py-2 text-sm border transition-colors ${
                active
                  ? 'border-blue-500/30 bg-blue-500/5 text-blue-700 dark:text-blue-300'
                  : 'border-transparent hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-600 dark:text-zinc-300'
              }`}
            >
              {l.label}
            </Link>
          )
        })}
        {filtered.length === 0 && (
          <div className="text-xs text-zinc-500">Nicio potrivire. Încearcă alt termen.</div>
        )}
      </nav>
    </aside>
  )
}
