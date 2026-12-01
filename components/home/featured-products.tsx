import { ProductCard } from "@/components/shop/product-card"
import { LineLink } from "@/components/common/line-link"
import type { ProductNormalized } from "@/lib/shopify/types/product-normalized"
import { homeContent } from "@/components/home/_data"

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

        <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
