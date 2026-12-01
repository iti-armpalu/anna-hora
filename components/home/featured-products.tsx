import { ProductCard } from "@/components/shop/product-card"
import { LineLink } from "@/components/common/line-link"
import type { ProductNormalized } from "@/lib/shopify/types/product-normalized"
import { homeContent } from "@/components/home/_data"
import { cn } from "@/lib/utils"

// Desktop columns follow the product count so a short collection never leaves an empty column.
// Full class names so Tailwind can see them.
const DESKTOP_COLUMNS: Record<number, string> = {
  1: "lg:grid-cols-2",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
}
const DEFAULT_DESKTOP_COLUMNS = "lg:grid-cols-4"

/** Products straight after the hero — the fastest path from landing to a product page. */
export default function FeaturedProducts({ products }: { products: ProductNormalized[] }) {
  const { featuredProducts } = homeContent
  if (products.length === 0) return null

  return (
    <section className="section">
      <div className="container-site flex flex-col gap-block">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-field">
          <div className="flex flex-col gap-tight">
            <h2 className="mb-0">{featuredProducts.heading}</h2>
            <p>{featuredProducts.description}</p>
          </div>
          <LineLink href={featuredProducts.cta.href}>{featuredProducts.cta.label}</LineLink>
        </div>

        <div
          className={cn(
            "grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6",
            DESKTOP_COLUMNS[products.length] ?? DEFAULT_DESKTOP_COLUMNS,
          )}
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
