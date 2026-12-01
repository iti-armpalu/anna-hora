import { cn } from "@/lib/utils"
import { CopyButton } from "@/components/ui/copy-button"
import type { TrackingStep } from "../_lib/order-details"
import { accountContent } from "../_data"

type Props = {
  steps: TrackingStep[]
  deliveryMethod: string | null
  trackingCompany: string | null
  trackingNumber: string | null
  trackingUrl: string | null
}

/** Inline delivery progress for an opened order — replaces the old tracking dialog (one less click). */
export function DeliveryStatus({ steps, deliveryMethod, trackingCompany, trackingNumber, trackingUrl }: Props) {
  const copy = accountContent.orders.delivery

  return (
    <div className="flex flex-col gap-field">
      <ol className="flex flex-col">
        {steps.map((step, index) => (
          <li key={step.label} className="relative flex gap-3 pb-field last:pb-0">
            {index < steps.length - 1 && (
              <span aria-hidden="true" className={cn("absolute bottom-0 left-[3.5px] top-3.5 w-px", step.completed ? "bg-primary" : "bg-border")} />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative mt-1.5 size-2 shrink-0 rounded-full",
                step.completed ? "bg-primary" : step.active ? "bg-background ring-1 ring-primary" : "bg-border"
              )}
            />
            <span className="flex flex-1 flex-wrap justify-between gap-x-3 text-xs">
              <span className={step.completed || step.active ? "text-foreground" : "text-muted-foreground"}>
                {step.label}
                <span className="sr-only">{step.completed ? " (completed)" : step.active ? " (current)" : ""}</span>
              </span>
              {step.date && <span className="tabular-nums text-muted-foreground">{step.date}</span>}
            </span>
          </li>
        ))}
      </ol>

      {deliveryMethod && <p className="text-xs">{deliveryMethod}</p>}

      {trackingNumber || trackingUrl ? (
        <div className="flex flex-col gap-1">
          {trackingNumber && (
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs">
              <span className="text-muted-foreground">{trackingCompany ?? copy.tracking}</span>
              <span className="tabular-nums text-foreground">{trackingNumber}</span>
              <CopyButton value={trackingNumber} label="tracking number" />
            </span>
          )}
          {trackingUrl && (
            <a href={trackingUrl} target="_blank" rel="noopener noreferrer" className="w-fit text-xs text-foreground underline underline-offset-4 hover:text-muted-foreground">
              {copy.trackWithCarrier}
            </a>
          )}
        </div>
      ) : (
        <p className="text-xs">{copy.noTracking}</p>
      )}
    </div>
  )
}
