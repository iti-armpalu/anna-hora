import Link from "next/link"
import type { Route } from "next"
import { RETURN_WINDOW_DAYS } from "@/lib/config/policies"

type Assurance = {
  title: string
  description: string
  href: Route
}

// Each promise links to the page that backs it up
const ASSURANCES: Assurance[] = [
  { title: "Easy returns", description: `Within ${RETURN_WINDOW_DAYS} days`, href: "/shipping-returns" },
  { title: "Made in Czechia", description: "Designed and crafted locally", href: "/about" },
  { title: "Premium silk", description: "Selected to last", href: "/our-silk" },
]

/** Three short purchase reassurances under Add to bag. Server component — passed into the client PDP as a slot. */
export function CustomerAssurance() {
  return (
    <ul className="grid grid-cols-3 border-y border-border">
      {ASSURANCES.map((item) => (
        <li key={item.title} className="[&+&]:border-l [&+&]:border-border">
          <Link
            href={item.href}
            prefetch={false}
            className="group flex h-full flex-col items-center gap-1 px-2 py-5 text-center"
          >
            <span className="text-2xs uppercase tracking-widest text-foreground underline-offset-4 decoration-1 group-hover:underline">
              {item.title}
            </span>
            <span className="text-xs text-muted-foreground">{item.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
