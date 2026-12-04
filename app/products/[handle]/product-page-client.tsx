"use client"

import { useMemo, useState, type ReactNode } from "react"
import type { Route } from "next"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useCart } from "@/context/cart-context"
import { formatPrice } from "@/hooks/use-price"
import { toast } from "sonner"
import type {
    ProductNormalized,
    ProductVariantNormalized,
    ColorSiblingNormalized,
} from "@/lib/shopify/types/product-normalized"

import { ProductGallery } from "./_components/product-gallery"
import { SizeGuideDialog } from "./_components/size-guide-dialog"
import { ProductDetailsAccordion } from "./_components/product-detail-accordion"
import ProductImageCarousel from "@/components/shop/product-image-carousel"
import { WishlistButton } from "@/components/wishlist-button"
import { ColorSwatches } from "./_components/color-swatches"
import { OptionGroup } from "./_components/option-group"
import { BackInStockForm } from "./_components/back-in-stock-form"
import { BACK_IN_STOCK_COPY } from "@/lib/config/back-in-stock"
import { PREORDER_COPY, getPreorderShippingText } from "@/lib/config/preorder"
import { isNewProduct } from "@/lib/shopify/utils/is-new-product"
import { LineLink } from "@/components/common/line-link"

const DELIVERY_INFO_HREF = "/shipping-returns#delivery" as Route

interface Props {
    product: ProductNormalized
    colorSiblings: ColorSiblingNormalized[]
    /** Size carried over from another colour via ?size= */
    initialSize: string | null
    /** Display name for shippingCountry, resolved on the server so it matches on hydration */
    shippingCountryName: string
    canShip: boolean
    /** Server-rendered reassurance block — passed in so its static markup stays out of the client bundle */
    assurance: ReactNode
}

export default function ProductPageClient({
    product,
    colorSiblings,
    initialSize,
    shippingCountryName,
    canShip,
    assurance,
}: Props) {
    const { addToCart, loading: isAdding } = useCart()
    const router = useRouter()
    const [showSizeGuide, setShowSizeGuide] = useState(false)

    // Size → variant map
    const sizeMap = useMemo(() => {
        const map = new Map<string, ProductVariantNormalized>()
        for (const variant of product.variants) {
            const sizeOpt = variant.selectedOptions.find(
                (opt) => opt.name.toLowerCase() === "size"
            )
            if (sizeOpt) map.set(sizeOpt.value, variant)
        }
        return map
    }, [product.variants])

    // Keep the size from the previous colour only if it can be bought in this one
    const [selectedSize, setSelectedSize] = useState<string | null>(() => {
        const carriedVariant = initialSize ? sizeMap.get(initialSize) : undefined
        return carriedVariant && carriedVariant.stockStatus !== "sold_out" ? initialSize : null
    })

    const sizes = useMemo(
        () =>
            Array.from(sizeMap.entries()).map(([size, variant]) => ({
                size,
                status: variant.stockStatus,
            })),
        [sizeMap]
    )

    const selectedVariant = selectedSize ? sizeMap.get(selectedSize) ?? null : null
    const sizeGuideId = product.metafields.sizeGuideId?.trim().toLowerCase() ?? null

    const formattedPrice = formatPrice({
        amount: selectedVariant ? selectedVariant.price.amount : product.minPrice,
        currencyCode: selectedVariant
            ? selectedVariant.price.currencyCode
            : product.currencyCode,
    })

    const isPreorder = selectedVariant?.stockStatus === "preorder"
    const isSelectedSoldOut = selectedVariant?.stockStatus === "sold_out"

    async function handleAddToBag() {
        if (!selectedVariant) {
            toast.error("Please select a size before adding to bag.")
            return
        }
        const result = await addToCart(selectedVariant.id, 1)
        if (!result.ok) {
            toast.error(result.error)
            // Stock may have changed since the page loaded — re-render with fresh sizes
            router.refresh()
            return
        }
        toast.success(
            `${product.title} added to bag • Size ${selectedSize}${isPreorder ? ` (${PREORDER_COPY.buttonLabel.toLowerCase()})` : ""}`
        )
    }

    return (
        <div className="container-site py-12">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-8 lg:gap-12">

                {/* Gallery */}
                <div className="hidden md:block">
                    <ProductGallery images={product.images} />
                </div>
                <div className="md:hidden">
                    <ProductImageCarousel product={product} showIndicator />
                </div>

                {/* Product info */}
                <div className="flex flex-col gap-block lg:sticky lg:top-[calc(var(--header-height)+1rem)] lg:h-fit">

                    {/* Title & price */}
                    <div className="flex flex-col gap-tight">
                        {/* Same quiet label as the product card; expires after NEW_WINDOW_DAYS */}
                        {isNewProduct(product.createdAt) && (
                            <span className="text-2xs uppercase tracking-wide text-primary">New</span>
                        )}
                        <h1 className="text-heading-md font-light font-serif">
                            {product.title}
                        </h1>
                        <p className="text-small text-muted-foreground">
                            {product.description}
                        </p>
                        <p className="text-heading-sm text-foreground">
                            {formattedPrice}
                        </p>
                    </div>

                    <ColorSwatches
                        siblings={colorSiblings}
                        currentHandle={product.handle}
                        selectedSize={selectedSize}
                    />

                    {/* Size */}
                    <OptionGroup
                        label="Size"
                        action={
                            <SizeGuideDialog
                                open={showSizeGuide}
                                onOpenChange={setShowSizeGuide}
                                sizeGuideId={sizeGuideId}
                            />
                        }
                    >
                        <div className="grid grid-cols-5 gap-2">
                            {sizes.map(({ size, status }) => {
                                const isSoldOut = status === "sold_out"
                                const isSelected = selectedSize === size
                                // Sold-out sizes are selectable only to offer the restock signup — which needs delivery to the visitor's country
                                const isUnavailable = isSoldOut && !canShip
                                const ariaLabel = isSoldOut
                                    ? `${size}, ${BACK_IN_STOCK_COPY.soldOut}`
                                    : status === "preorder"
                                        ? `${size}, ${PREORDER_COPY.sizeBadge}`
                                        : size
                                return (
                                    <Button
                                        key={size}
                                        onClick={() => setSelectedSize(size)}
                                        disabled={isUnavailable}
                                        aria-label={ariaLabel}
                                        aria-pressed={isSelected}
                                        variant={isSelected ? "default" : "outline"}
                                        // px-0: grid cells set the width; button padding would crowd "XL" on mobile
                                        className={cn(
                                            "px-0",
                                            isSoldOut && "line-through",
                                            isSoldOut && !isSelected && "text-muted-foreground",
                                            isUnavailable && "opacity-40 cursor-not-allowed"
                                        )}
                                    >
                                        {size}
                                    </Button>
                                )
                            })}
                        </div>
                        {isPreorder && (
                            <div className="border border-border bg-secondary px-4 py-3 space-y-1">
                                <p className="text-small font-medium text-foreground">
                                    {PREORDER_COPY.buttonLabel} · {getPreorderShippingText(product.preorderLeadTimeWeeks)}
                                </p>
                                <p className="text-xs text-muted-foreground">{PREORDER_COPY.explainer}</p>
                            </div>
                        )}
                        {product.metafields.fitNotes && (
                            <p className="text-xs text-muted-foreground">
                                {product.metafields.fitNotes}
                            </p>
                        )}
                    </OptionGroup>

                    {/* Add to bag */}
                    {!canShip ? (
                        <div className="flex flex-col gap-tight border-t border-border pt-field">
                            <p className="text-small text-foreground">
                                We don&apos;t currently deliver to {shippingCountryName}.
                            </p>
                            <LineLink href={DELIVERY_INFO_HREF}>See where we deliver</LineLink>
                        </div>
                    ) : isSelectedSoldOut && selectedVariant && selectedSize ? (
                        <BackInStockForm
                            key={selectedVariant.id}
                            variantId={selectedVariant.id}
                            size={selectedSize}
                            trailing={<WishlistButton product={product} variant="inline" />}
                        />
                    ) : (
                        <div className="flex gap-2">
                            <Button
                                size="lg"
                                onClick={handleAddToBag}
                                className="flex-1"
                                disabled={!selectedVariant || isAdding}
                                aria-busy={isAdding}
                            >
                                {!selectedVariant
                                    ? "Select a size"
                                    : isAdding
                                        ? "Adding…"
                                        : isPreorder
                                        ? `${PREORDER_COPY.buttonLabel} – ${formattedPrice}`
                                        : `Add to Bag – ${formattedPrice}`}
                            </Button>
                            <WishlistButton product={product} variant="inline" />
                        </div>
                    )}

                    {assurance}
                    <ProductDetailsAccordion product={product} />
                </div>
            </div>
        </div>
    )
}