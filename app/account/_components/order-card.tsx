"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { Money, OrderSummary } from "@/lib/shopify/types/customer"
import { accountContent } from "../_data"
import { formatMoney, formatOrderDate, getFulfillmentLabel, isDispatchedStatus } from "../_utils"
import { buildLineItems, buildTotals, buildTrackingSteps, hasReturnableItems, type OrderDetails } from "../_lib/order-details"
import { LineItemRow } from "./line-item-row"
import { DeliveryStatus } from "./delivery-status"
import { RequestReturnDialog } from "./request-return-dialog"

type LoadState = "idle" | "loading" | "loaded" | "error"

function PanelSection({ title, children, first }: { title: string; children: ReactNode; first?: boolean }) {
  return (
    <section className={cn("flex flex-col gap-field", !first && "border-t border-border pt-block")}>
      <h4 className="label-uppercase mb-0">{title}</h4>
      {children}
    </section>
  )
}

function TotalRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4 text-small", strong ? "text-foreground" : "text-muted-foreground")}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  )
}

/** Placeholder rows while the order details load. */
function OrderSkeleton() {
  return (
    <div className="flex flex-col gap-field" aria-hidden="true">
      {[0, 1].map((row) => (
        <div key={row} className="flex gap-4">
          <div className="aspect-[4/5] w-16 animate-pulse bg-muted" />
          <div className="flex flex-1 flex-col gap-2 pt-1">
            <div className="h-3 w-2/3 animate-pulse bg-muted" />
            <div className="h-3 w-1/3 animate-pulse bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}

const money = (value: Money | null): string => formatMoney(value)

/** One order: a quiet summary row that opens into items + a Delivery / Summary / Actions panel. */
export function OrderCard({ order }: { order: OrderSummary }) {
  const copy = accountContent.orders
  const [isOpen, setIsOpen] = useState(false)
  const [loadState, setLoadState] = useState<LoadState>("idle")
  const [details, setDetails] = useState<OrderDetails | null>(null)
  const [returnOpen, setReturnOpen] = useState(false)

  async function loadDetails(): Promise<void> {
    setLoadState("loading")
    try {
      const response = await fetch(`/api/account/order-details?id=${encodeURIComponent(order.id)}`, { cache: "no-store" })
      if (!response.ok) throw new Error(`Order details ${response.status}`)
      const json = (await response.json()) as { order: OrderDetails }
      setDetails(json.order)
      setLoadState("loaded")
    } catch (err: unknown) {
      console.error("Order details failed:", err instanceof Error ? err.message : err)
      setLoadState("error")
    }
  }

  function toggle(): void {
    const next = !isOpen
    setIsOpen(next)
    if (next && loadState === "idle") void loadDetails()
  }

  const isDispatched = isDispatchedStatus(order.fulfillmentStatus)
  // Returns only once everything has shipped — unshipped items can't be returned
  const isReturnEligible = order.fulfillmentStatus === "FULFILLED"
  const items = details ? buildLineItems(details) : []
  const totals = details ? buildTotals(order, details, items) : null
  const tracking = details?.fulfillments.nodes[0]?.trackingInformation[0] ?? null
  const canReturn = hasReturnableItems(items)
  const panelId = `${order.id}-details`

  return (
    <li>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-x-4 py-5 text-left"
      >
        <span className="flex flex-col gap-1">
          <span className="text-body text-foreground">{order.name}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            {copy.placed(formatOrderDate(order.processedAt))}
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <span aria-hidden="true" className={cn("size-1.5 rounded-full", isDispatched ? "bg-primary" : "ring-1 ring-muted-foreground")} />
              {getFulfillmentLabel(order.fulfillmentStatus)}
            </span>
          </span>
        </span>
        <span className="pt-0.5 text-small tabular-nums text-foreground">
          {formatMoney(order.paymentInformation?.totalPaidAmount ?? order.totalPrice)}
        </span>
        <Plus strokeWidth={1.25} aria-hidden="true" className={cn("mt-1 size-4 transition-transform duration-200", isOpen && "rotate-45")} />
      </button>

      <div id={panelId} inert={!isOpen} className={cn("grid transition-all duration-300", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="overflow-hidden">
          <div className="pb-block">
            {loadState === "loading" && <OrderSkeleton />}

            {loadState === "error" && (
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <p role="alert" className="text-small text-destructive">{copy.loadError}</p>
                <button type="button" onClick={() => void loadDetails()} className="text-small text-foreground underline underline-offset-4">
                  {copy.retry}
                </button>
              </div>
            )}

            {details && totals && (
              <div className="grid grid-cols-1 gap-block xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-10">
                <ul className="divide-y divide-border border-t border-border">
                  {items.map((item) => (
                    <LineItemRow key={item.id} item={item} />
                  ))}
                </ul>

                <aside className="flex flex-col gap-block self-start bg-secondary p-6">
                  <PanelSection title={copy.panel.delivery} first>
                    <DeliveryStatus
                      steps={buildTrackingSteps(details)}
                      deliveryMethod={details.shippingLine?.title ?? null}
                      trackingCompany={tracking?.company ?? null}
                      trackingNumber={tracking?.number ?? null}
                      trackingUrl={tracking?.url ?? null}
                    />
                  </PanelSection>

                  <PanelSection title={copy.panel.summary}>
                    <div className="flex flex-col gap-tight">
                      <TotalRow label={copy.subtotal} value={money(totals.subtotal)} />
                      {totals.shipping && <TotalRow label={copy.shipping} value={money(totals.shipping)} />}
                      <TotalRow label={copy.totalPaid} value={money(totals.totalPaid)} strong />
                      {totals.pendingRefund && <TotalRow label={copy.refundPending} value={money(totals.pendingRefund)} />}
                      {totals.refunded && <TotalRow label={copy.refunded} value={`−${money(totals.refunded)}`} />}
                      {totals.netPaid && <TotalRow label={copy.netPaid} value={money(totals.netPaid)} strong />}
                    </div>
                  </PanelSection>

                  <PanelSection title={copy.panel.help}>
                    {isReturnEligible && (
                      <>
                        <Button variant="outline" size="sm" className="w-full" onClick={() => setReturnOpen(true)} disabled={!canReturn}>
                          {copy.requestReturn}
                        </Button>
                        {!canReturn && <p className="text-xs">{copy.noReturnable}</p>}
                      </>
                    )}
                    <Link href={copy.contact.href} className="w-fit text-xs text-foreground underline underline-offset-4 hover:text-muted-foreground">
                      {copy.contact.label}
                    </Link>
                  </PanelSection>
                </aside>

                {isReturnEligible && (
                  <RequestReturnDialog open={returnOpen} onOpenChange={setReturnOpen} orderNumber={order.name} orderId={order.id} items={items} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </li>
  )
}
