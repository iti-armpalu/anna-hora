import { DEFAULT_COUNTRY } from "@/lib/config/market"
import { getAvailableCountries } from "./queries/localization"

/** The country to price in: the visitor's own if enabled in Shopify, otherwise the default market. */
export async function resolveMarketCountry(shippingCountry: string): Promise<string> {
  const availableCountries = await getAvailableCountries()
  return availableCountries?.includes(shippingCountry) ? shippingCountry : DEFAULT_COUNTRY
}
