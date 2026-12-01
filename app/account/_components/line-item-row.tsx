import Image from "next/image"
import type { Money } from "@/lib/shopify/types/customer"
import { accountContent } from "../_data"
import { cn } from "@/lib/utils"
import { formatMoney } from "../_utils"
import type { ReturnEvent } from "../_lib/order-details"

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

/** One return's progress for this item: each step with its date, pending steps muted. */
function ReturnTimeline({ event }: { event: ReturnEvent }) {
  return (
    <div className="mt-tight flex flex-col gap-1 border-l border-border pl-3">
      <span className="text-2xs uppercase tracking-widest text-muted-foreground">
        {event.returnName ?? "Return"} · {accountContent.orders.quantity(event.quantity)}
      </span>
      <ol className="flex flex-col gap-1">
        {event.steps.map((step) => (
          <li key={step.label} className={cn("flex flex-wrap justify-between gap-x-4 text-xs", step.done ? "text-foreground" : "text-muted-foreground")}>
            <span>{step.label}</span>
            <span className="tabular-nums text-muted-foreground">
              {[step.detail, step.date].filter(Boolean).join(" · ")}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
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
          <ReturnTimeline key={event.returnId} event={event} />
        ))}
      </div>
    </li>
  )
}
