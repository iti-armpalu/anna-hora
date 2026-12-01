import Link from "next/link"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CartButton } from "@/app/cart/_components/cart-button"
import AuthNav from "./auth-nav"

// All three actions share the ghost icon button, 20px icon and 1.5 stroke
export function QuickActions() {
  return (
    <div className="flex items-center md:gap-2">
      <Button asChild variant="ghost" size="icon">
        <Link href="/wishlist" prefetch={false}>
          <Heart className="h-5 w-5" strokeWidth={1.5} />
          <span className="sr-only">Wishlist</span>
        </Link>
      </Button>
      <CartButton />
      <AuthNav />
    </div>
  )
}
