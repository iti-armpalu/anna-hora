import type { ReactNode } from "react"
import Image from "next/image"
import { signinContent } from "../_data"

/** Split screen: brand image on the left (desktop), content on the right. Fills the screen below the header. */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { image, quote } = signinContent

  return (
    <div className="flex min-h-[calc(100dvh-var(--header-height))]">
      <div className="relative hidden bg-secondary lg:block lg:w-1/2">
        <Image src={image.src} alt={image.alt} fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-foreground/15 to-transparent" />
        <p className="absolute inset-x-0 bottom-0 p-12 text-heading-lg font-light text-balance text-background">
          {quote.text} <em>{quote.em}</em>
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-background">
        <div className="container-site max-w-md py-12">{children}</div>
      </div>
    </div>
  )
}
