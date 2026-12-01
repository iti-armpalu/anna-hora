import { SHOPIFY_CONFIG, SHOPIFY_ENDPOINT } from "../config"

type LocalizationResponse = {
  data?: {
    localization: {
      availableCountries: { isoCode: string }[]
    }
  }
  errors?: { message: string }[]
}

const LOCALIZATION_QUERY = `
  query GetLocalization {
    localization {
      availableCountries {
        isoCode
      }
    }
  }
`

/**
 * Countries enabled in Shopify Markets, or null if the list couldn't be loaded.
 * Callers treat null as "unknown" and don't block buying — checkout validates the address anyway.
 * Uses fetch directly: shopifyFetch calls this to resolve the market, so it can't depend on it.
 */
export async function getAvailableCountries(): Promise<string[] | null> {
  try {
    const res = await fetch(SHOPIFY_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": SHOPIFY_CONFIG.publicAccessToken,
      },
      body: JSON.stringify({ query: LOCALIZATION_QUERY }),
      cache: "force-cache",
      next: { revalidate: 60 * 60 },
    })

    if (!res.ok) {
      console.error("[Shopify localization HTTP error]", res.status)
      return null
    }

    const json = (await res.json()) as LocalizationResponse
    if (json.errors?.length || !json.data) {
      console.error("[Shopify localization GraphQL errors]", json.errors)
      return null
    }

    return json.data.localization.availableCountries.map((country) => country.isoCode)
  } catch (err: unknown) {
    console.error("[Shopify localization failed]", err instanceof Error ? err.message : err)
    return null
  }
}
