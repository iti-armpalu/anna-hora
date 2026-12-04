import { NextResponse } from "next/server"
import { z } from "zod"
import { emailSchema } from "@/lib/validation/email"
import { subscribeToBackInStock, subscribeToNewsletter } from "@/lib/klaviyo/client"

const VARIANT_GID_PATTERN = /^gid:\/\/shopify\/ProductVariant\/(\d+)$/
const NEWSLETTER_SOURCE = "Back in stock form"

const requestSchema = z.object({
  email: emailSchema,
  variantId: z.string().regex(VARIANT_GID_PATTERN),
  // Optional, unticked by default — only then is the person added to the newsletter
  newsletter: z.boolean().default(false),
  // Honeypot: hidden from people, filled in by bots
  website: z.string().optional(),
})

type BackInStockResponse = { ok: true } | { ok: false; error: "invalid_email" | "invalid_request" | "server_error" }

function respond(body: BackInStockResponse, status = 200): NextResponse<BackInStockResponse> {
  return NextResponse.json(body, { status })
}

export async function POST(request: Request): Promise<NextResponse<BackInStockResponse>> {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    const emailInvalid = parsed.error.issues.some((issue) => issue.path[0] === "email")
    return respond({ ok: false, error: emailInvalid ? "invalid_email" : "invalid_request" }, 400)
  }

  const { email, variantId, newsletter, website } = parsed.data
  if (website) return respond({ ok: true })

  // Regex already matched, so the capture group exists
  const numericVariantId = VARIANT_GID_PATTERN.exec(variantId)![1]

  const [restock, newsletterResult] = await Promise.all([
    subscribeToBackInStock(email, numericVariantId),
    newsletter ? subscribeToNewsletter(email, NEWSLETTER_SOURCE) : Promise.resolve(null),
  ])

  if (!restock.ok) {
    return respond({ ok: false, error: "server_error" }, restock.reason === "not_configured" ? 500 : 502)
  }
  // The alert is what they came for; a failed newsletter opt-in is logged in the client helper, not shown
  if (newsletterResult && !newsletterResult.ok) {
    console.error("Back in stock: newsletter opt-in failed after a successful restock signup")
  }
  return respond({ ok: true })
}
