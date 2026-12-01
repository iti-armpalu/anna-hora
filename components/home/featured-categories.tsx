import type { CollectionCard } from "@/lib/shopify/collection"
import { SectionHeader } from "@/components/common/section-header"
import { homeContent } from "@/components/home/_data"
import CategoryCard from "./category-card"

export default function FeaturedCategories({ collections }: { collections: CollectionCard[] }) {
  const { categories } = homeContent
  if (collections.length === 0) return null

  return (
    <section className="section bg-secondary">
      <div className="container-site">
        <SectionHeader titleTop={categories.heading} titleEm={categories.headingEm} subtitle={categories.description} />
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-3">
          {collections.map((collection) => (
            <CategoryCard key={collection.id} collection={collection} />
          ))}
        </div>
      </div>
    </section>
  )
}
