import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { DEFAULT_COUNTRY, SHIPPING_COUNTRY_COOKIE } from "@/lib/config/market"

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365

export function proxy(req: NextRequest) {
  const res = NextResponse.next()

  // Only set on the first visit — re-setting on every response adds a Set-Cookie header to everything
  if (!req.cookies.has(SHIPPING_COUNTRY_COOKIE)) {
    const geoCountry = req.headers.get("x-vercel-ip-country")
    res.cookies.set(SHIPPING_COUNTRY_COOKIE, geoCountry || DEFAULT_COUNTRY, {
      path: "/",
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: COOKIE_MAX_AGE_SECONDS,
    })
  }

  return res
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
