import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { pageMeta } from "@/lib/config/metadata"
import { getAuthSession } from "@/lib/auth/session"
import { isSigninErrorCode, SIGNIN_ERROR_PARAM } from "@/lib/auth/signin-errors"
import { Button } from "@/components/ui/button"
import { DashList } from "@/components/common/dash-list"
import { signinContent } from "./_data"
import { AuthLayout } from "./_components/auth-layout"

export const metadata: Metadata = pageMeta.signIn

export default async function SigninPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const [{ isAuthenticated }, query] = await Promise.all([getAuthSession(), searchParams])
  if (isAuthenticated) redirect("/account")

  const errorCode = query[SIGNIN_ERROR_PARAM]
  const errorMessage = isSigninErrorCode(errorCode) ? signinContent.errors[errorCode] : null

  return (
    <AuthLayout>
      <div className="flex flex-col gap-block">
        <div className="flex flex-col gap-field">
          <h1 className="text-heading-md font-light text-balance mb-0">{signinContent.title}</h1>
          <p className="text-small">{signinContent.description}</p>
        </div>

        {errorMessage && (
          <p role="alert" className="border border-destructive/40 px-4 py-3 text-small text-destructive">
            {errorMessage}
          </p>
        )}

        <div className="flex flex-col gap-field">
          <span className="label-uppercase">{signinContent.benefitsTitle}</span>
          <DashList items={signinContent.benefits} />
        </div>

        {/* Plain link, not client navigation: the route handler redirects to Shopify's sign-in */}
        <Button asChild size="lg" className="w-full">
          <a href="/api/auth/login">{signinContent.cta}</a>
        </Button>
      </div>
    </AuthLayout>
  )
}
