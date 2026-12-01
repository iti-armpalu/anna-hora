import { formatPrice } from "@/hooks/use-price"
import type { Money } from "@/lib/shopify/types/customer"

// Fixed locale: these render on the server and the client, and must produce identical text
const LOCALE = "en-GB"

export function formatOrderDate(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString(LOCALE, { day: "numeric", month: "long", year: "numeric" })
}

export function formatOrderDateTime(iso: string | null | undefined): string | null {
  if (!iso) return null
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleString(LOCALE, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
}

/** Same money format as the rest of the site (e.g. "CZK 7,300"). */
export function formatMoney(money: Money | null | undefined): string {
  return money ? formatPrice(money) : "—"
}

export function toAmount(money: Money | null | undefined): number {
  return Number(money?.amount ?? 0)
}

const FULFILLMENT_LABELS: Record<string, string> = {
  UNFULFILLED: "Preparing",
  IN_PROGRESS: "Preparing",
  ON_HOLD: "On hold",
  SCHEDULED: "Scheduled",
  PARTIALLY_FULFILLED: "Partly dispatched",
  FULFILLED: "Dispatched",
  RESTOCKED: "Cancelled",
}

/** Customer-facing order status instead of the raw API enum. */
export function getFulfillmentLabel(status: string): string {
  return FULFILLMENT_LABELS[status] ?? "Processing"
}

const RETURN_LABELS: Record<string, string> = {
  REQUESTED: "Return requested",
  OPEN: "Return in progress",
  CLOSED: "Returned",
  DECLINED: "Return declined",
  CANCELED: "Return cancelled",
}

export function getReturnLabel(status: string, isRefunded: boolean): string {
  return isRefunded ? "Refunded" : RETURN_LABELS[status] ?? "Returned"
}
