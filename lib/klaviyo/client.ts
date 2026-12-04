import "server-only"

const KLAVIYO_API_URL = "https://a.klaviyo.com/api"
const KLAVIYO_REVISION = "2025-10-15"
const KLAVIYO_TIMEOUT_MS = 8000
// Klaviyo's composite catalog-variant id for a single-catalog Shopify integration
const SHOPIFY_CATALOG_VARIANT_PREFIX = "$shopify:::$default:::"

export type KlaviyoResult = { ok: true } | { ok: false; reason: "not_configured" | "request_failed" }

async function klaviyoPost(path: string, payload: unknown, label: string): Promise<KlaviyoResult> {
  const privateKey = process.env.KLAVIYO_PRIVATE_KEY
  if (!privateKey) {
    console.error(`${label}: missing KLAVIYO_PRIVATE_KEY`)
    return { ok: false, reason: "not_configured" }
  }

  try {
    const response = await fetch(`${KLAVIYO_API_URL}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Klaviyo-API-Key ${privateKey}`,
        "Content-Type": "application/vnd.api+json",
        Accept: "application/vnd.api+json",
        revision: KLAVIYO_REVISION,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(KLAVIYO_TIMEOUT_MS),
      cache: "no-store",
    })

    // Both endpoints accept the job asynchronously (202); any non-2xx is a real failure
    if (!response.ok) {
      console.error(`${label}: Klaviyo ${response.status}`, await response.text())
      return { ok: false, reason: "request_failed" }
    }
    return { ok: true }
  } catch (err: unknown) {
    console.error(`${label}: request failed:`, err instanceof Error ? err.message : err)
    return { ok: false, reason: "request_failed" }
  }
}

/**
 * Subscribe Profiles: records SUBSCRIBED email consent and respects the list's opt-in setting.
 * ("Add profile to list" would NOT record consent.)
 */
export function subscribeToNewsletter(email: string, source?: string): Promise<KlaviyoResult> {
  const listId = process.env.KLAVIYO_LIST_ID
  if (!listId) {
    console.error("Klaviyo newsletter: missing KLAVIYO_LIST_ID")
    return Promise.resolve({ ok: false, reason: "not_configured" })
  }

  return klaviyoPost(
    "/profile-subscription-bulk-create-jobs/",
    {
      data: {
        type: "profile-subscription-bulk-create-job",
        attributes: {
          ...(source && { custom_source: source }),
          profiles: {
            data: [
              {
                type: "profile",
                attributes: { email, subscriptions: { email: { marketing: { consent: "SUBSCRIBED" } } } },
              },
            ],
          },
        },
        relationships: { list: { data: { type: "list", id: listId } } },
      },
    },
    "Klaviyo newsletter"
  )
}

/**
 * Queues a restock alert for one variant. Starts the "Back in Stock" flow, which waits
 * until that variant is in stock again. Needs no marketing consent — the person asked for it.
 */
export function subscribeToBackInStock(email: string, shopifyVariantId: string): Promise<KlaviyoResult> {
  return klaviyoPost(
    "/back-in-stock-subscriptions/",
    {
      data: {
        type: "back-in-stock-subscription",
        attributes: {
          channels: ["EMAIL"],
          profile: { data: { type: "profile", attributes: { email } } },
        },
        relationships: {
          variant: {
            data: { type: "catalog-variant", id: `${SHOPIFY_CATALOG_VARIANT_PREFIX}${shopifyVariantId}` },
          },
        },
      },
    },
    "Klaviyo back in stock"
  )
}
