import Image from "next/image"
import { SectionHeader } from "@/components/common/section-header"
import { LineLink } from "@/components/common/line-link"
import { homeContent } from "@/components/home/_data"

export default function OurSilkSection() {
  const { ourSilk } = homeContent

  return (
    <section className="section">
      <div className="container-site grid grid-cols-1 items-center gap-block md:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
          <Image src={ourSilk.image.src} alt={ourSilk.image.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-field lg:max-w-lg">
          <SectionHeader titleTop={ourSilk.heading} titleEm={ourSilk.headingEm} align="left" />
          <p className="md:hidden">{ourSilk.mobileSummary}</p>
          {ourSilk.paragraphs.map((paragraph) => (
            <p key={paragraph} className="hidden md:block">
              {paragraph}
            </p>
          ))}
          <LineLink href={ourSilk.cta.href} className="mt-tight">
            {ourSilk.cta.label}
          </LineLink>
        </div>
      </div>
    </section>
  )
}
