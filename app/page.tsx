import type { Metadata } from "next"
import { pageMeta } from "@/lib/config/metadata"
import { siteConfig } from "@/lib/config/site"
import { getCollectionByHandle, getCollectionCards } from "@/lib/shopify"
import type { CollectionCard } from "@/lib/shopify/collection"
import type { ProductNormalized } from "@/lib/shopify/types/product-normalized"
import HeroSection from "@/components/home/hero-section"
import FeaturedProducts from "@/components/home/featured-products"
import FeaturedCategories from "@/components/home/featured-categories"
import OurSilkSection from "@/components/home/our-silk-section"
import GiftingSection from "@/components/home/gifting-section"
import { NewsletterSection } from "@/components/common/newsletter-section"

export const metadata: Metadata = {
  ...pageMeta.home,
  title: { absolute: `Mulberry silk loungewear | ${siteConfig.displayName}` },
}

const FEATURED_COLLECTION = "featured"
const FEATURED_LIMIT = 4
const CATEGORY_HANDLES = ["shirts", "shorts", "trousers"]

// Each home section is optional: a failed fetch hides that section instead of failing the whole page
async function getFeaturedProductsSafe(): Promise<ProductNormalized[]> {
  try {
    const collection = await getCollectionByHandle(FEATURED_COLLECTION)
    return (collection?.products ?? []).slice(0, FEATURED_LIMIT)
  } catch (err: unknown) {
    console.error("Home featured products failed:", err instanceof Error ? err.message : err)
    return []
  }
}

async function getCategoriesSafe(): Promise<CollectionCard[]> {
  try {
    return await getCollectionCards(CATEGORY_HANDLES)
  } catch (err: unknown) {
    console.error("Home categories failed:", err instanceof Error ? err.message : err)
    return []
  }
}

export default async function HomePage() {
  const [featuredProducts, categories] = await Promise.all([getFeaturedProductsSafe(), getCategoriesSafe()])

  return (
    <>
      <HeroSection />
      {/* Products first after the hero — story and gifting follow */}
      <FeaturedProducts products={featuredProducts} />
      <FeaturedCategories collections={categories} />
      <OurSilkSection />
      <GiftingSection />
      <NewsletterSection />
    </>
  )
}
