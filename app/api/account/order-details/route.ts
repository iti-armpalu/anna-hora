import { NextRequest, NextResponse } from "next/server"
import { customerAccountGraphql } from "@/lib/shopify/customer-account-graphql"
import { ORDER_DETAILS_QUERY, ORDER_RETURN_DATES_QUERY } from "@/lib/shopify/queries/customer"
import { requireAuthApi } from "@/lib/auth/require-auth-api"
import type { OrderDetails, ReturnDates } from "@/app/account/_lib/order-details"

const LINE_ITEMS_LIMIT = 50

type OrderDetailsResponse = { order: OrderDetails | null }
type ReturnDatesResponse = { order: { returns: { nodes: Array<{ id: string } & ReturnDates> } } | null }

type RouteResponse = { order: OrderDetails } | { error: string }

/** Optional enrichment — returns an empty map (and logs) if the dates can't be fetched. */
async function getReturnDates(id: string): Promise<Map<string, ReturnDates>> {
  try {
    const data = await customerAccountGraphql<ReturnDatesResponse>(ORDER_RETURN_DATES_QUERY, { id })
    return new Map((data.order?.returns.nodes ?? []).map(({ id: returnId, ...dates }) => [returnId, dates]))
  } catch (err: unknown) {
    console.error("Return dates unavailable:", err instanceof Error ? err.message : err)
    return new Map()
  }
}

export async function GET(req: NextRequest): Promise<NextResponse<RouteResponse>> {
  const id = req.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "Missing order id" }, { status: 400 })

  const auth = await requireAuthApi()
  if (!auth.ok) return NextResponse.json({ error: "Not authenticated" }, { status: auth.status })

  try {
    // Independent requests — run in parallel
    const [details, returnDates] = await Promise.all([
      customerAccountGraphql<OrderDetailsResponse>(ORDER_DETAILS_QUERY, { id, lineItemsFirst: LINE_ITEMS_LIMIT }),
      getReturnDates(id),
    ])

    if (!details.order) return NextResponse.json({ error: "Order not found" }, { status: 404 })

    const order: OrderDetails = {
      ...details.order,
      returns: {
        nodes: details.order.returns.nodes.map((ret) => ({ ...ret, ...returnDates.get(ret.id) })),
      },
    }
    return NextResponse.json({ order })
  } catch (err: unknown) {
    // Full detail in the logs; the browser only gets a generic message
    console.error("Order details failed:", err instanceof Error ? err.message : err)
    return NextResponse.json({ error: "Failed to load order details" }, { status: 500 })
  }
}
