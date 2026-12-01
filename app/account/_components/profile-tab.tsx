"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { AccountCustomer } from "@/lib/shopify/types/customer"
import { accountContent } from "../_data"

type UpdateResponse = { ok: boolean }

export function ProfileTab({ customer }: { customer: AccountCustomer }) {
  const router = useRouter()
  const copy = accountContent.details
  // Real first/last name from the API — splitting displayName would mangle multi-part names
  const [firstName, setFirstName] = useState(customer.firstName ?? "")
  const [lastName, setLastName] = useState(customer.lastName ?? "")
  const [isSaving, setIsSaving] = useState(false)

  const hasChanges =
    firstName.trim() !== (customer.firstName ?? "") || lastName.trim() !== (customer.lastName ?? "")

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    setIsSaving(true)
    try {
      const response = await fetch("/api/account/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: firstName.trim(), lastName: lastName.trim() }),
      })
      const result = (await response.json().catch(() => null)) as UpdateResponse | null
      if (!response.ok || !result?.ok) {
        toast.error(copy.saveError)
        return
      }
      toast.success(copy.saved)
      router.refresh()
    } catch (err: unknown) {
      console.error("Profile update failed:", err instanceof Error ? err.message : err)
      toast.error(copy.saveError)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-block">
      <div className="grid grid-cols-1 gap-block sm:grid-cols-2 sm:gap-6">
        <div className="flex flex-col gap-tight">
          <Label htmlFor="firstName">{copy.firstName}</Label>
          <Input id="firstName" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </div>
        <div className="flex flex-col gap-tight">
          <Label htmlFor="lastName">{copy.lastName}</Label>
          <Input id="lastName" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </div>
      </div>

      <div className="flex flex-col gap-tight">
        <Label htmlFor="email">{copy.email}</Label>
        <Input id="email" value={customer.email ?? ""} readOnly aria-describedby="email-note" className="bg-secondary text-muted-foreground" />
        <p id="email-note" className="text-xs">{copy.emailNote}</p>
      </div>

      <Button type="submit" className="w-fit" disabled={!hasChanges || isSaving} aria-busy={isSaving}>
        {isSaving ? copy.saving : copy.save}
      </Button>
    </form>
  )
}
