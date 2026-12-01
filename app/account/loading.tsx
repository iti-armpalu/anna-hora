import { siteConfig } from "@/lib/config/site";
import { Spinner } from "../../components/ui/spinner";


export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary">
      <div className="text-center">
        <Spinner size="lg" className="mb-4" />
        <p className="text-muted-foreground text-small">Loading {siteConfig.displayName}</p>
      </div>
    </div>
  )
}
  