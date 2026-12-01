import { NEW_WINDOW_DAYS } from "@/lib/config/merchandising"

const DAY_MS = 24 * 60 * 60 * 1000

/** True while a product is inside the "New" window — expires on its own, no tags to maintain. */
export function isNewProduct(createdAt: string | undefined, now: number = Date.now()): boolean {
  // Older wishlist items saved in localStorage have no createdAt
  if (!createdAt) return false
  const created = Date.parse(createdAt)
  if (Number.isNaN(created)) return false
  return now - created < NEW_WINDOW_DAYS * DAY_MS
}
