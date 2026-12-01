import type { Money, OrderSummary } from "@/lib/shopify/types/customer"
import type { LineItemDetails } from "../_components/line-item-row"
import { formatMoney, formatOrderDateTime, toAmount } from "../_utils"

export type ReturnDates = {
    createdAt?: string | null
    updatedAt?: string | null
    closedAt?: string | null
}

// Shape of /api/account/order-details — fetched when an order row is opened
export type OrderDetails = {
    id: string;
    name: string;

    // Order lifecycle
    createdAt: string;
    processedAt: string;
    fulfillmentStatus: string;
    financialStatus: string | null;

    // Money
    totalPrice: Money;
    totalRefunded: Money;

    // Refund events
    refunds: Array<{
        id: string;
        createdAt: string | null;
        updatedAt: string;
        returnName: string | null;
        totalRefunded: Money;
    }>;

    // Refund/payment transactions
    transactions: Array<{
        id: string;
        kind: string | null;
        status: string | null;
        createdAt: string;
        processedAt: string | null;
        transactionAmount: {
            shopMoney: Money;
            presentmentMoney: Money;
        };
    }>;

    // Delivery method
    shippingLine: {
        title: string;
        handle: string | null;
        originalPrice: Money;
    } | null;

    // Fulfillment / tracking
    fulfillments: {
        nodes: Array<{
            id: string;
            createdAt: string;
            updatedAt: string;
            trackingInformation: Array<{
                company: string | null;
                number: string | null;
                url: string | null;
            }>;
        }>;
    };

    // Return events
    returns: {
        nodes: Array<{
            id: string;
            name: string | null;
            status: string;
            /** From the optional dates query — absent if it couldn't be fetched */
            createdAt?: string | null;
            updatedAt?: string | null;
            closedAt?: string | null;
            returnLineItems: {
                nodes: Array<{
                    lineItem: { id: string };
                    quantity: number;
                }>;
            };
        }>;
    };

    // Purchased items
    lineItems: {
        nodes: Array<{
            id: string;
            name: string;
            title: string;
            quantity: number;
            refundableQuantity: number;
            variantTitle?: string | null;
            variantOptions: Array<{ name: string; value: string }>;
            price?: Money | null;
            totalPrice: Money | null;
            currentTotalPrice: Money | null;
            image?: { url: string; altText?: string | null } | null;
        }>;
    };
};

export type TrackingStep = {
    label: string
    description: string
    date: string | null
    completed: boolean
    active: boolean
}

const OPEN_RETURN_STATUSES = new Set(["REQUESTED", "OPEN"])

export function buildTrackingSteps(details: OrderDetails): TrackingStep[] {
    const firstFulfillment = details.fulfillments.nodes[0] ?? null
    const hasFulfillment = Boolean(firstFulfillment)

    return [
        {
            label: "Order confirmed",
            description: "Your order has been placed and confirmed",
            date: formatOrderDateTime(details.createdAt),
            completed: true,
            active: !details.processedAt,
        },
        {
            label: details.fulfillmentStatus === "IN_PROGRESS" ? "In progress" : "Processing",
            description: "Your order is being prepared for dispatch",
            date: formatOrderDateTime(details.processedAt),
            completed: hasFulfillment,
            active: !hasFulfillment,
        },
        {
            label: "Dispatched",
            description: "Your parcel is on its way",
            date: formatOrderDateTime(firstFulfillment?.createdAt),
            completed: hasFulfillment,
            active: hasFulfillment,
        },
    ]
}

export type ReturnStep = {
    label: string
    date: string | null
    detail?: string
    done: boolean
}

export type ReturnEvent = {
    returnId: string
    returnName: string | null
    status: string
    quantity: number
    steps: ReturnStep[]
}

/**
 * Customer-facing return progress. Shopify has no "approved at" date: approval is shown as a
 * step, dated with the last update only while it's the current state.
 */
function buildReturnSteps(ret: OrderDetails["returns"]["nodes"][number], refund: OrderDetails["refunds"][number] | null): ReturnStep[] {
    const requested: ReturnStep = { label: "Return requested", date: formatOrderDateTime(ret.createdAt), done: true }
    const steps: ReturnStep[] = [requested]

    switch (ret.status) {
        case "REQUESTED":
            steps.push({ label: "Awaiting approval", date: null, done: false })
            break
        case "OPEN":
            steps.push({ label: "Approved — send your item back", date: formatOrderDateTime(ret.updatedAt), done: true })
            break
        case "CLOSED":
            steps.push({ label: "Approved", date: null, done: true })
            steps.push({ label: "Item received", date: formatOrderDateTime(ret.closedAt), done: true })
            break
        case "DECLINED":
            steps.push({ label: "Return declined", date: formatOrderDateTime(ret.closedAt ?? ret.updatedAt), done: true })
            break
        case "CANCELED":
            steps.push({ label: "Return cancelled", date: formatOrderDateTime(ret.closedAt ?? ret.updatedAt), done: true })
            break
    }

    if (refund) {
        steps.push({
            label: "Refunded",
            date: formatOrderDateTime(refund.createdAt ?? refund.updatedAt),
            detail: formatMoney(refund.totalRefunded),
            done: true,
        })
    } else if (ret.status === "CLOSED") {
        steps.push({ label: "Refund in progress", date: null, done: false })
    }

    return steps
}

/** Line items with any returns/refunds attached to them. */
export function buildLineItems(details: OrderDetails): LineItemDetails[] {
    const eventsByLineItem = new Map<string, ReturnEvent[]>()

    for (const ret of details.returns.nodes) {
        const refund =
            details.refunds.find((r) => r.returnName !== null && ret.name !== null && r.returnName === ret.name) ?? null
        const steps = buildReturnSteps(ret, refund)
        for (const line of ret.returnLineItems.nodes) {
            const events = eventsByLineItem.get(line.lineItem.id) ?? []
            events.push({ returnId: ret.id, returnName: ret.name, status: ret.status, quantity: line.quantity, steps })
            eventsByLineItem.set(line.lineItem.id, events)
        }
    }

    return details.lineItems.nodes.map((li) => ({
        id: li.id,
        name: li.name,
        quantity: li.quantity,
        variantOptions: li.variantOptions,
        imageUrl: li.image?.url ?? null,
        imageAlt: li.image?.altText ?? null,
        totalPrice: li.totalPrice,
        price: li.price ?? null,
        refundableQuantity: li.refundableQuantity,
        returnEvents: eventsByLineItem.get(li.id) ?? [],
    }))
}

export function hasReturnableItems(items: LineItemDetails[]): boolean {
    return items.some(
        (item) =>
            item.refundableQuantity > 0 &&
            !(item.returnEvents ?? []).some((event) => OPEN_RETURN_STATUSES.has(event.status))
    )
}

export type OrderTotals = {
    subtotal: Money
    shipping: Money | null
    totalPaid: Money
    pendingRefund: Money | null
    refunded: Money | null
    netPaid: Money | null
}

export function buildTotals(order: OrderSummary, details: OrderDetails, items: LineItemDetails[]): OrderTotals {
    const totalPaid = order.paymentInformation?.totalPaidAmount ?? details.totalPrice
    const currencyCode = totalPaid.currencyCode
    const money = (amount: number): Money => ({ amount: amount.toFixed(2), currencyCode })

    const pendingRefunds = details.transactions.filter((tx) => tx.kind === "REFUND" && tx.status === "PENDING")
    const pendingAmount = pendingRefunds.reduce((sum, tx) => sum + toAmount(tx.transactionAmount.presentmentMoney), 0)
    const refundedAmount = toAmount(details.totalRefunded)

    return {
        subtotal: money(items.reduce((sum, item) => sum + toAmount(item.totalPrice), 0)),
        shipping: details.shippingLine?.originalPrice ?? null,
        totalPaid,
        pendingRefund: pendingRefunds.length > 0 ? money(pendingAmount) : null,
        refunded: refundedAmount > 0 ? details.totalRefunded : null,
        netPaid: refundedAmount > 0 ? money(toAmount(totalPaid) - refundedAmount) : null,
    }
}
