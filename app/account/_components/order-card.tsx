"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { Money, OrderSummary } from "@/lib/shopify/types/customer"
import { accountContent } from "../_data"
import { formatMoney, formatOrderDate, getFulfillmentLabel } from "../_utils"
import {
    buildLineItems,
    buildTotals,
    buildTrackingSteps,
    hasReturnableItems,
    type OrderDetails,
} from "../_lib/order-details"
import { LineItemRow } from "./line-item-row"
import { TrackingDialog } from "./tracking-dialog"
import { RequestReturnDialog } from "./request-return-dialog"

type LoadState = "idle" | "loading" | "loaded" | "error"

function TotalRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
    return (
        <div className={cn("flex justify-between", strong ? "text-foreground" : "text-muted-foreground")}>
            <span>{label}</span>
            <span className="tabular-nums">{value}</span>
        </div>
    )
}

const money = (value: Money | null): string => formatMoney(value)

/** One order as a hairline row; details load the first time it's opened. */
export function OrderCard({ order }: { order: OrderSummary }) {
    const copy = accountContent.orders
    const [isOpen, setIsOpen] = useState(false)
    const [loadState, setLoadState] = useState<LoadState>("idle")
    const [details, setDetails] = useState<OrderDetails | null>(null)
    const [trackingOpen, setTrackingOpen] = useState(false)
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

    const items = details ? buildLineItems(details) : []
    const totals = details ? buildTotals(order, details, items) : null
    const firstFulfillment = details?.fulfillments.nodes[0] ?? null
    const tracking = firstFulfillment?.trackingInformation[0] ?? null
    const canReturn = hasReturnableItems(items)
    const isDispatched = order.fulfillmentStatus === "FULFILLED"
    const total = order.paymentInformation?.totalPaidAmount ?? order.totalPrice

    return (
        <li>
            <button
                type="button"
                onClick={toggle}
                aria-expanded={isOpen}
                className="grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-5 text-left sm:grid-cols-[1fr_auto_auto_auto]"
            >
                <span className="flex flex-col gap-1">
                    <span className="text-body text-foreground">{order.name}</span>
                    <span className="text-xs text-muted-foreground">{copy.placed(formatOrderDate(order.processedAt))}</span>
                </span>
                <span className="text-xs uppercase tracking-widest text-muted-foreground max-sm:col-start-1 max-sm:row-start-3">
                    {getFulfillmentLabel(order.fulfillmentStatus)}
                </span>
                <span className="text-small tabular-nums text-foreground max-sm:row-span-1">{formatMoney(total)}</span>
                <Plus
                    strokeWidth={1.25}
                    aria-hidden="true"
                    className={cn("size-4 shrink-0 transition-transform duration-200 max-sm:hidden", isOpen && "rotate-45")}
                />
            </button>

            <div inert={!isOpen} className={cn("grid transition-all duration-300", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                <div className="overflow-hidden">
                    <div className="flex flex-col gap-block pb-block">
                        {loadState === "loading" && <p className="text-small">…</p>}

                        {loadState === "error" && (
                            <div className="flex items-baseline gap-4">
                                <p role="alert" className="text-small text-destructive">{copy.loadError}</p>
                                <button type="button" onClick={() => void loadDetails()} className="text-small text-foreground underline underline-offset-4">
                                    {copy.retry}
                                </button>
                            </div>
                        )}

                        {details && totals && (
                            <>
                                <ul className="divide-y divide-border border-t border-border">
                                    {items.map((item) => (
                                        <LineItemRow key={item.id} item={item} />
                                    ))}
                                </ul>

                                <div className="flex flex-col gap-tight border-t border-border pt-field text-small sm:ml-auto sm:w-72">
                                    <TotalRow label={copy.subtotal} value={money(totals.subtotal)} />
                                    {totals.shipping && <TotalRow label={copy.shipping} value={money(totals.shipping)} />}
                                    <TotalRow label={copy.totalPaid} value={money(totals.totalPaid)} strong />
                                    {totals.pendingRefund && <TotalRow label={copy.refundPending} value={money(totals.pendingRefund)} />}
                                    {totals.refunded && <TotalRow label={copy.refunded} value={`−${money(totals.refunded)}`} />}
                                    {totals.netPaid && <TotalRow label={copy.netPaid} value={money(totals.netPaid)} strong />}
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <Button variant="outline" size="sm" onClick={() => setTrackingOpen(true)}>
                                        {copy.track}
                                    </Button>
                                    {isDispatched && (
                                        <Button variant="outline" size="sm" onClick={() => setReturnOpen(true)} disabled={!canReturn}>
                                            {copy.requestReturn}
                                        </Button>
                                    )}
                                    <Link href={copy.contact.href} className="text-small text-foreground underline underline-offset-4 hover:text-muted-foreground">
                                        {copy.contact.label}
                                    </Link>
                                </div>
                                {isDispatched && !canReturn && <p className="text-xs">{copy.noReturnable}</p>}

                                <TrackingDialog
                                    open={trackingOpen}
                                    onOpenChange={setTrackingOpen}
                                    orderNumber={order.name}
                                    steps={buildTrackingSteps(details)}
                                    deliveryMethod={details.shippingLine?.title ?? null}
                                    trackingCompany={tracking?.company ?? null}
                                    trackingNumber={tracking?.number ?? null}
                                    trackingUrl={tracking?.url ?? null}
                                />
                                {isDispatched && (
                                    <RequestReturnDialog
                                        open={returnOpen}
                                        onOpenChange={setReturnOpen}
                                        orderNumber={order.name}
                                        orderId={order.id}
                                        items={items}
                                    />
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </li>
    )
}
