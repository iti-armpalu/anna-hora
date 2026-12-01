import type { Metadata } from "next"
import Link from "next/link"
import { pageMeta } from "@/lib/config/metadata"
import { requireAuth } from "@/lib/auth/requireAuth"
import { customerAccountGraphql } from "@/lib/shopify/customer-account-graphql"
import { CUSTOMER_PROFILE_QUERY, CUSTOMER_ORDERS_QUERY } from "@/lib/shopify/queries/customer"
import type { AccountCustomer, OrderSummary } from "@/lib/shopify/types/customer"
import { Button } from "@/components/ui/button"
import { accountContent } from "./_data"
import AccountTabs from "./_components/account-tabs"

export const metadata: Metadata = pageMeta.account

const ORDERS_PAGE_SIZE = 20

type ProfileResponse = {
  customer: {
    firstName: string | null
    lastName: string | null
    displayName: string
    emailAddress: { emailAddress: string } | null
  }
}

type OrdersResponse = {
  customer: { orders: { nodes: OrderSummary[] } }
}

const LINK_CLASS = "text-small text-foreground transition-colors hover:text-muted-foreground"

export default async function AccountPage() {
  await requireAuth()

  const [profile, orders] = await Promise.all([
    customerAccountGraphql<ProfileResponse>(CUSTOMER_PROFILE_QUERY),
    customerAccountGraphql<OrdersResponse>(CUSTOMER_ORDERS_QUERY, { first: ORDERS_PAGE_SIZE }),
  ])

  const customer: AccountCustomer = {
    firstName: profile.customer.firstName,
    lastName: profile.customer.lastName,
    displayName: profile.customer.displayName,
    email: profile.customer.emailAddress?.emailAddress ?? null,
    // Already newest-first from the query (reverse: true)
    orders: orders.customer.orders.nodes,
  }
  const { aside } = accountContent

  return (
    // Desktop: at least a full screen below the header, so short tabs (Your details) don't pull the footer into view
    <div className="container-site py-12 lg:min-h-[calc(100dvh-var(--header-height))] lg:py-16">
      <header className="mb-block flex flex-col gap-field border-b border-border pb-block sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-tight">
          <h1 className="text-heading-lg font-light text-balance mb-0">
            {accountContent.greeting(customer.firstName)}
          </h1>
          {customer.email && <p className="text-small">{customer.email}</p>}
        </div>
        {/* Plain link: the route handler clears the session and redirects */}
        <a
          href="/api/auth/logout"
          className="w-fit text-xs uppercase tracking-widest text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {accountContent.signOut}
        </a>
      </header>

      <div className="grid grid-cols-1 gap-[var(--section-padding)] lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
        <AccountTabs customer={customer} />

        {/* Keeps the account from being a dead end: back to shopping, plus help */}
        <aside className="flex flex-col gap-block lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:self-start">
          <div className="flex flex-col gap-field bg-secondary p-6">
            <span className="label-uppercase">{aside.shopTitle}</span>
            <Button asChild className="w-full">
              <Link href={aside.shopCta.href}>{aside.shopCta.label}</Link>
            </Button>
            <Link href={aside.wishlist.href} className={LINK_CLASS}>
              {aside.wishlist.label}
            </Link>
          </div>
          <nav aria-label={aside.helpTitle} className="flex flex-col gap-field">
            <span className="label-uppercase">{aside.helpTitle}</span>
            <ul className="flex flex-col gap-tight">
              {aside.helpLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={LINK_CLASS}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  )
}
