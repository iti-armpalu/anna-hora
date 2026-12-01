import Link from "next/link"
import type { Route } from "next"
import { cn } from "@/lib/utils"

type Props = {
  href: Route
  children: string
  className?: string
  /**
   * When the link sits inside a larger clickable card, render a span and let the card's
   * `group` hover drive the line — a nested <a> inside a link would be invalid.
   */
  asSpan?: boolean
}

const LINE = "h-px w-6 bg-current transition-[width] duration-300 group-hover:w-10"

/** Brand text link: label followed by a hairline that grows on hover. */
export function LineLink({ href, children, className, asSpan = false }: Props) {
  // As a span, the parent card is the `group`; as a link, the link itself is
  const classes = cn("inline-flex w-fit items-center gap-3 text-small font-medium text-primary", !asSpan && "group", className)
  const content = (
    <>
      {children}
      <span aria-hidden="true" className={LINE} />
    </>
  )

  return asSpan ? <span className={classes}>{content}</span> : <Link href={href} className={classes}>{content}</Link>
}
