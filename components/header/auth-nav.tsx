import Link from "next/link"
import { User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getAuthSession } from "@/lib/auth/session"

export default async function AuthNav() {
  const { isAuthenticated } = await getAuthSession()

  return (
    <Button asChild variant="ghost" size="icon">
      <Link href={isAuthenticated ? "/account" : "/signin"}>
        <User className="h-5 w-5" strokeWidth={1.5} />
        <span className="sr-only">{isAuthenticated ? "My account" : "Sign in"}</span>
      </Link>
    </Button>
  )
}
