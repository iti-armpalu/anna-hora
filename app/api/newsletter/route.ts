import { NextResponse } from "next/server"
import { z } from "zod"
import { emailSchema } from "@/lib/validation/email"
import { subscribeToNewsletter } from "@/lib/klaviyo/client"

const requestSchema = z.object({
  email: emailSchema,
  // Honeypot: hidden from people, filled in by bots
  website: z.string().optional(),
})

type NewsletterResponse = { ok: true } | { ok: false; error: "invalid_email" | "server_error" }

function respond(body: NewsletterResponse, status = 200): NextResponse<NewsletterResponse> {
  return NextResponse.json(body, { status })
}

export async function POST(request: Request): Promise<NextResponse<NewsletterResponse>> {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return respond({ ok: false, error: "invalid_email" }, 400)

  const { email, website } = parsed.data
  // Pretend success to bots so they don't retry; nothing is sent to Klaviyo
  if (website) return respond({ ok: true })

  const result = await subscribeToNewsletter(email)
  if (!result.ok) {
    return respond({ ok: false, error: "server_error" }, result.reason === "not_configured" ? 500 : 502)
  }
  return respond({ ok: true })
}
