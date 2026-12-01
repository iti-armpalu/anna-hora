import Image from "next/image"
import Link from "next/link"
import type { Route } from "next"
import { Button } from "@/components/ui/button"
import { LineLink } from "@/components/common/line-link"
import { homeContent } from "@/components/home/_data"

type GiftTileProps = {
  image: { src: string; alt: string }
  eyebrow: string
  heading: string
  description: string
  cta: { label: string; href: string }
  /** Gift card is a direct purchase path (filled button); packaging is informational (text link) */
  primary?: boolean
}

function GiftTile({ image, eyebrow, heading, description, cta, primary = false }: GiftTileProps) {
  return (
    <article className="flex flex-col gap-tight">
      <div className="relative mb-field aspect-[4/3] overflow-hidden bg-secondary">
        <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
      <span className="label-uppercase">{eyebrow}</span>
      <h3 className="text-heading-md font-light mb-0">{heading}</h3>
      <p className="text-small">{description}</p>
      <div className="mt-tight">
        {primary ? (
          <Button asChild>
            <Link href={cta.href as Route}>{cta.label}</Link>
          </Button>
        ) : (
          <LineLink href={cta.href as Route}>{cta.label}</LineLink>
        )}
      </div>
    </article>
  )
}

export default function GiftingSection() {
  const { gifting } = homeContent

  return (
    <section className="section border-t border-border">
      <div className="container-site">
        <div className="mx-auto mb-12 flex max-w-[var(--content-narrow)] flex-col gap-field text-center">
          <h2 className="text-balance mb-0">{gifting.heading}</h2>
          <p>
            {gifting.description} {gifting.subDescription}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:gap-x-10">
          <GiftTile {...gifting.giftCard} eyebrow={gifting.giftCard.badge} primary />
          <GiftTile {...gifting.packaging} eyebrow={gifting.packaging.badge} />
        </div>
      </div>
    </section>
  )
}
