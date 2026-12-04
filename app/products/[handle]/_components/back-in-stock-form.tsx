"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { BACK_IN_STOCK_COPY } from "@/lib/config/back-in-stock"

type SubmitState = "idle" | "submitting" | "success" | "error"
type ApiResponse = { ok: boolean; error?: "invalid_email" | "invalid_request" | "server_error" }

type Props = {
    variantId: string
    size: string
    /** Shown next to the submit button, e.g. the wishlist toggle */
    trailing?: ReactNode
}

/** Restock alert signup for one sold-out size. Mount with key={variantId} so it resets per size. */
export function BackInStockForm({ variantId, size, trailing }: Props) {
    const [email, setEmail] = useState("")
    const [newsletter, setNewsletter] = useState(false)
    const [state, setState] = useState<SubmitState>("idle")
    const [errorMessage, setErrorMessage] = useState("")
    const ids = useId()
    const isSubmitting = state === "submitting"

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        setState("submitting")
        setErrorMessage("")

        try {
            const response = await fetch("/api/back-in-stock", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, variantId, newsletter, website: form.get("website") }),
            })
            const result = (await response.json().catch(() => null)) as ApiResponse | null

            if (response.ok && result?.ok) {
                setState("success")
                return
            }
            setErrorMessage(
                result?.error === "invalid_email" ? BACK_IN_STOCK_COPY.errors.invalidEmail : BACK_IN_STOCK_COPY.errors.generic
            )
            setState("error")
        } catch (err: unknown) {
            console.error("Back in stock submit failed:", err instanceof Error ? err.message : err)
            setErrorMessage(BACK_IN_STOCK_COPY.errors.generic)
            setState("error")
        }
    }

    if (state === "success") {
        return (
            <div className="flex items-center gap-2">
                <p role="status" aria-live="polite" className="flex-1 text-small text-foreground">
                    {BACK_IN_STOCK_COPY.success(size)}
                </p>
                {trailing}
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-field">
            <p className="text-small text-foreground">{BACK_IN_STOCK_COPY.intro(size)}</p>

            {/* Honeypot — off-screen and skipped by keyboard and screen readers */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />

            <div className="flex gap-2">
                <Input
                    type="email"
                    name="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={BACK_IN_STOCK_COPY.placeholder}
                    aria-label={BACK_IN_STOCK_COPY.emailLabel}
                    aria-invalid={state === "error"}
                    aria-describedby={state === "error" ? `${ids}-error` : undefined}
                    disabled={isSubmitting}
                    className="min-w-0 flex-1"
                />
                <Button type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
                    {isSubmitting ? BACK_IN_STOCK_COPY.submitting : BACK_IN_STOCK_COPY.cta}
                </Button>
                {trailing}
            </div>

            <label htmlFor={`${ids}-newsletter`} className="flex cursor-pointer items-center gap-tight text-xs text-muted-foreground">
                <Checkbox
                    id={`${ids}-newsletter`}
                    checked={newsletter}
                    onCheckedChange={(checked) => setNewsletter(checked === true)}
                    disabled={isSubmitting}
                    className="rounded-none"
                />
                {BACK_IN_STOCK_COPY.newsletterOptIn}
            </label>

            {state === "error" && (
                <p id={`${ids}-error`} role="alert" className="text-small text-destructive">
                    {errorMessage}
                </p>
            )}
        </form>
    )
}
