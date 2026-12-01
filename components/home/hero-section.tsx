import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { homeContent } from "@/components/home/_data"

export default function HeroSection() {
  const { hero } = homeContent

  return (
    // Fills the screen below the sticky header
    <section className="relative flex h-[calc(100dvh-var(--header-height))] min-h-[32rem] items-end overflow-hidden md:items-center">
      <Image src={hero.image.src} alt={hero.image.alt} fill priority sizes="100vw" className="object-cover" />
      {/* Brand near-black wash from the left (from the bottom on mobile, where the text sits) */}
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/25 to-transparent md:bg-gradient-to-r md:from-foreground/55 md:via-foreground/20" />

      {/* Same container as the header and page content, so the text lines up with the logo */}
      <div className="container-site relative z-10 pb-16 md:pb-0">
        <div className="flex max-w-2xl flex-col gap-field">
          <h1 className="text-background text-balance mb-0">
            {hero.heading.top} <em>{hero.heading.em}</em>
          </h1>
          <p className="text-heading-sm font-light text-background/85">{hero.description}</p>
          <div className="mt-tight flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" variant="inverse">
              <Link href={hero.ctas.primary.href}>{hero.ctas.primary.label}</Link>
            </Button>
            <Button asChild size="lg" variant="outline-inverse">
              <Link href={hero.ctas.secondary.href}>{hero.ctas.secondary.label}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
