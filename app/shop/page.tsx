import type { Metadata } from "next"
import { getCollections, getProducts } from "@/lib/shopify"
import { pageMeta } from "@/lib/config/metadata"
import ShopClient from "./shop-client"

export const metadata: Metadata = pageMeta.shop

const SHOP_PRODUCT_LIMIT = 250

export default async function Page() {
  // Products arrive newest first (sorted in PRODUCTS_QUERY)
  const [collections, { products }] = await Promise.all([getCollections(), getProducts(SHOP_PRODUCT_LIMIT)])

  return <ShopClient initialProducts={products} collections={collections} activeCollection={null} />
}
