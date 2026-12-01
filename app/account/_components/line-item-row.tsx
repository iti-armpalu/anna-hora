import Image from "next/image"
import type { Money } from "@/lib/shopify/types/customer"
import { accountContent } from "../_data"
import { formatMoney, getReturnLabel } from "../_utils"

type ReturnEvent = {
  returnId: string
  returnName: string | null
  status: string
  quantity: number
  isRefunded: boolean
}

export type LineItemDetails = {
  id: string
  name: string
  quantity: number
  variantOptions: Array<{ name: string; value: string }>
  imageUrl: string | null
  imageAlt: string | null
  totalPrice: Money | null
  price: Money | null
  refundableQuantity: number
  returnEvents?: ReturnEvent[]
}

function getOption(options: LineItemDetails["variantOptions"], name: string): string | null {
  return options.find((option) => option.name.toLowerCase() === name)?.value ?? null
}

export function LineItemRow({ item }: { item: LineItemDetails }) {
  // Shopify names lines "Title - Variant"; the variant is shown separately
  const title = item.name.split(" - ")[0]
  const meta = [getOption(item.variantOptions, "color"), getOption(item.variantOptions, "size"), accountContent.orders.quantity(item.quantity)]
    .filter(Boolean)
    .join(" · ")

  return (
    <li className="flex gap-4 py-field">
      <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden bg-secondary">
        {item.imageUrl && (
          <Image src={item.imageUrl} alt={item.imageAlt ?? title} fill sizes="64px" className="object-cover" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-4">
          <span className="text-small text-foreground">{title}</span>
          <span className="text-small tabular-nums text-foreground">{formatMoney(item.totalPrice)}</span>
        </div>
        <span className="text-xs text-muted-foreground">{meta}</span>
        {(item.returnEvents ?? []).map((event) => (
          <span key={`${event.returnId}-${event.status}`} className="text-xs text-foreground">
            {getReturnLabel(event.status, event.isRefunded)} · {accountContent.orders.quantity(event.quantity)}
            {event.returnName && <span className="text-muted-foreground"> ({event.returnName})</span>}
          </span>
        ))}
      </div>
    </li>
  )
}
