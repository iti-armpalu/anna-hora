"use client"

import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { CopyButton } from "@/components/ui/copy-button"
import type { TrackingStep } from "../_lib/order-details"

type Props = {
    open: boolean
    onOpenChange: (open: boolean) => void
    orderNumber: string
    steps: TrackingStep[]
    deliveryMethod: string | null
    trackingCompany: string | null
    trackingNumber: string | null
    trackingUrl: string | null
}

const LINK_CLASS = "text-small text-foreground underline underline-offset-4 hover:text-muted-foreground"

export function TrackingDialog({
    open,
    onOpenChange,
    orderNumber,
    steps,
    deliveryMethod,
    trackingCompany,
    trackingNumber,
    trackingUrl,
}: Props) {
    const hasTracking = Boolean(trackingCompany || trackingNumber || trackingUrl)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-block sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-heading-sm font-light">Order {orderNumber}</DialogTitle>
                    <DialogDescription>{deliveryMethod ?? "Track the progress of your order."}</DialogDescription>
                </DialogHeader>

                {/* Progress: brand dots on a hairline */}
                <ol className="flex flex-col">
                    {steps.map((step, index) => {
                        const isLast = index === steps.length - 1
                        return (
                            <li key={step.label} className="relative flex gap-4 pb-block last:pb-0">
                                {!isLast && (
                                    <span
                                        aria-hidden="true"
                                        className={cn("absolute bottom-0 left-[3.5px] top-4 w-px", step.completed ? "bg-primary" : "bg-border")}
                                    />
                                )}
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        "relative mt-1.5 size-2 shrink-0 rounded-full",
                                        step.completed ? "bg-primary" : step.active ? "bg-background ring-1 ring-primary" : "bg-border"
                                    )}
                                />
                                <div className="flex flex-col gap-1">
                                    <span className={cn("text-small", step.completed || step.active ? "text-foreground" : "text-muted-foreground")}>
                                        {step.label}
                                        <span className="sr-only">{step.completed ? " (completed)" : step.active ? " (current)" : ""}</span>
                                    </span>
                                    <span className="text-xs text-muted-foreground">{step.description}</span>
                                    {step.date && <span className="text-2xs tabular-nums text-muted-foreground">{step.date}</span>}
                                </div>
                            </li>
                        )
                    })}
                </ol>

                <div className="flex flex-col gap-tight bg-secondary p-5">
                    <span className="label-uppercase">Tracking{trackingCompany ? ` · ${trackingCompany}` : ""}</span>
                    {hasTracking ? (
                        <>
                            {trackingNumber && (
                                <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                                    <span className="text-small tabular-nums text-foreground">{trackingNumber}</span>
                                    <CopyButton value={trackingNumber} label="tracking number" />
                                </span>
                            )}
                            {trackingUrl && (
                                <a href={trackingUrl} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                                    Track with the carrier
                                </a>
                            )}
                        </>
                    ) : (
                        <p className="text-small">
                            Tracking details will appear here once your parcel has been handed to the carrier.
                        </p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
