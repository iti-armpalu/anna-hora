import Image from "next/image"
import Link from "next/link"
import type { Route } from "next"
import type { CollectionCard } from "@/lib/shopify/collection"
import { LineLink } from "@/components/common/line-link"
import { homeContent } from "@/components/home/_data"

export default function CategoryCard({ collection }: { collection: CollectionCard }) {
  const href = `/collections/${collection.handle}` as Route

  return (
    <Link href={href} className="group flex flex-col gap-tight">
      <div className="relative mb-field aspect-[4/5] overflow-hidden bg-muted">
        {collection.image && (
          <Image
            src={collection.image.url}
            alt={collection.image.altText ?? collection.title}
            fill
            sizes="(min-width: 640px) 33vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        )}
      </div>
      <h3 className="text-heading-sm mb-0">{collection.title}</h3>
      {collection.description && <p className="text-small line-clamp-2">{collection.description}</p>}
      {/* Span, not a link — the whole card is already the link */}
      <LineLink href={href} asSpan className="mt-tight">
        {homeContent.categories.cardCta(collection.title)}
      </LineLink>
    </Link>
  )
}
