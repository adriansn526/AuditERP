import Link from 'next/link'

export type RelatedLink = {
  url: string
  title: string
  score?: number
}

export default function RelatedLinks({ items, title = 'Articole similare' }: { items: RelatedLink[]; title?: string }) {
  if (!items?.length) return null
  return (
    <section aria-labelledby="related-links-title" className="related-links">
      <h2 id="related-links-title" className="text-lg font-semibold mb-3">{title}</h2>
      <ul className="space-y-2 list-disc pl-5">
        {items.map((it, idx) => (
          <li key={idx}>
            <Link href={it.url} className="text-blue-600 hover:underline">
              {it.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
