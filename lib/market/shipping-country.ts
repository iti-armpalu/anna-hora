import { DEFAULT_COUNTRY, SHIPPING_COUNTRY_COOKIE } from "@/lib/config/market"

// Matches both next/headers cookies() and NextRequest.cookies
type CookieReader = { get(name: string): { value: string } | undefined }

export function readShippingCountry(cookieStore: CookieReader): string {
  return cookieStore.get(SHIPPING_COUNTRY_COOKIE)?.value || DEFAULT_COUNTRY
}

/** "DE" → "Germany". Falls back to the code if the runtime doesn't know it. */
export function getCountryName(isoCode: string): string {
  try {
    return new Intl.DisplayNames(["en-GB"], { type: "region" }).of(isoCode) ?? isoCode
  } catch {
    return isoCode
  }
}
