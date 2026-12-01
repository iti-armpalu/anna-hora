import Link from "next/link"
import { Button } from "@/components/ui/button"
import type { OrderSummary } from "@/lib/shopify/types/customer"
import { accountContent } from "../_data"
import { OrderCard } from "./order-card"

export function OrdersTab({ orders }: { orders: OrderSummary[] }) {
  const { orders: copy } = accountContent

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-start gap-field py-8">
        <h2 className="text-heading-md font-light mb-0">{copy.emptyTitle}</h2>
        <p className="text-small">{copy.emptyText}</p>
        <Button asChild className="mt-tight">
          <Link href={copy.emptyCta.href}>{copy.emptyCta.label}</Link>
        </Button>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-border border-y border-border">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </ul>
  )
}
