"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

import { FiltersPanel } from "./_components/filters-panel";
import { SortControl } from "./_components/sort-control";
import { ViewToggle } from "./_components/view-toggle";
import { ProductCard } from "@/components/shop/product-card";
import { FilterSidebar } from "./_components/filter-sidebar";
import { MobileFilterSheet } from "./_components/mobile-filter-sheet";
import { ActiveFilters, type ActiveFilterChip } from "./_components/active-filters";
import { formatPrice } from "@/hooks/use-price";

import { ProductNormalized } from "@/lib/shopify/types/product-normalized";
import { CollectionNormalized } from "@/lib/shopify/types/collection-normalized";
import { buildFilterData } from "@/lib/filters/build-filter-data";
import { Button } from "@/components/ui/button";
import { isPurchasable } from "@/lib/shopify/utils/stock-status";

type GridDensity = "comfortable" | "compact"

const FILTER_WIDTH = 280

interface Props {
  initialProducts: ProductNormalized[];
  collections: CollectionNormalized[];
  activeCollection: string | null;
}

export default function ShopClient({
  initialProducts,
  collections,
  activeCollection,
}: Props) {
  // -------------------------------------------------
  // Base products
  // -------------------------------------------------
  const [products] = useState<ProductNormalized[]>(initialProducts);

  // -------------------------------------------------
  // SORT + VIEW
  // -------------------------------------------------
  const [selectedSort, setSelectedSort] = useState<
    "newest" | "price-low" | "price-high" | "bestsellers"
  >("newest");

  const [density, setDensity] = useState<GridDensity>("compact")
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)
  const [hideFloatingFilterButton, setHideFloatingFilterButton] = useState(false);

  // -------------------------------------------------
  // FILTER STATES
  // -------------------------------------------------
  const [edits, setEdits] = useState<string[]>([]);
  const [fabric, setFabric] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] =
    useState<[number, number] | null>(null);

  // -------------------------------------------------
  // PRICE BOUNDS
  // -------------------------------------------------
  const priceBounds = useMemo<[number, number]>(() => {
    if (products.length === 0) return [0, 0];

    const prices = products
      .map((p) => Number(p.minPrice))
      .filter((n) => !Number.isNaN(n));

    return [Math.min(...prices), Math.max(...prices)];
  }, [products]);

  useEffect(() => {
    setPriceRange(priceBounds);
  }, [priceBounds]);

  // -------------------------------------------------
  // ACTIVE FILTERS — single source for the count, the chips and "clear all"
  // -------------------------------------------------
  const isPriceFiltered =
    priceRange !== null &&
    (priceRange[0] !== priceBounds[0] || priceRange[1] !== priceBounds[1]);

  const clearAllFilters = () => {
    setEdits([]);
    setFabric([]);
    setSizes([]);
    setColors([]);
    setPriceRange(priceBounds);
  };

  const currency = products[0]?.currencyCode;

  const activeFilterChips: ActiveFilterChip[] = [
    ...edits.map((value) => ({
      id: `edit:${value}`,
      label: value,
      onRemove: () => setEdits((prev) => prev.filter((v) => v !== value)),
    })),
    ...fabric.map((value) => ({
      id: `fabric:${value}`,
      label: value,
      onRemove: () => setFabric((prev) => prev.filter((v) => v !== value)),
    })),
    // "Size M" rather than "M" — a bare letter is ambiguous in a row of chips
    ...sizes.map((value) => ({
      id: `size:${value}`,
      label: `Size ${value}`,
      onRemove: () => setSizes((prev) => prev.filter((v) => v !== value)),
    })),
    ...colors.map((value) => ({
      id: `color:${value}`,
      label: value,
      onRemove: () => setColors((prev) => prev.filter((v) => v !== value)),
    })),
    ...(isPriceFiltered && priceRange
      ? [{
          id: "price",
          label: `${formatPrice({ amount: priceRange[0], currencyCode: currency })} – ${formatPrice({ amount: priceRange[1], currencyCode: currency })}`,
          onRemove: () => setPriceRange(priceBounds),
        }]
      : []),
  ];

  const activeFilterCount = activeFilterChips.length;

  // -------------------------------------------------
  // HELPERS
  // -------------------------------------------------
  function getProductPrice(product: ProductNormalized) {
    return Number(product.minPrice);
  }

  type ProductBooleanFlag = "isBestseller" | "isLimited";

  const hasFlag = useCallback(
    (product: ProductNormalized, key: ProductBooleanFlag) => {
      return product.metafields[key] === true;
    },
    []
  );

  // -------------------------------------------------
  // FILTER DATA
  // -------------------------------------------------
  const filterData = useMemo(() => {
    return buildFilterData(products);
  }, [products]);

  // -------------------------------------------------
  // FILTERING
  // -------------------------------------------------
  const filteredProducts = useMemo(() => {
    let arr = [...products];

    if (edits.length > 0) {
      arr = arr.filter((p) =>
        p.metafields.edit
          ? edits.includes(p.metafields.edit)
          : false
      );
    }

    if (fabric.length > 0) {
      arr = arr.filter((p) =>
        p.metafields.fabricShort
          ? fabric.includes(p.metafields.fabricShort)
          : false
      );
    }

    if (sizes.length > 0) {
      arr = arr.filter((product) =>
        product.variants.some((variant) => {
          if (!isPurchasable(variant.stockStatus)) return false;

          const sizeOpt = variant.selectedOptions.find(
            (opt) => opt.name.toLowerCase() === "size"
          );

          return sizeOpt && sizes.includes(sizeOpt.value);
        })
      );
    }

    if (colors.length > 0) {
      arr = arr.filter((p) =>
        p.options.some(
          (opt) =>
            opt.name.toLowerCase() === "color" &&
            opt.values.some((v) => colors.includes(v))
        )
      );
    }

    if (priceRange) {
      const [min, max] = priceRange;

      arr = arr.filter((p) => {
        const price = Number(p.minPrice);
        return price >= min && price <= max;
      });
    }

    return arr;
  }, [products, edits, fabric, sizes, colors, priceRange]);

  // -------------------------------------------------
  // SORTING
  // -------------------------------------------------
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      switch (selectedSort) {
        case "price-low":
          return getProductPrice(a) - getProductPrice(b);

        case "price-high":
          return getProductPrice(b) - getProductPrice(a);

        case "bestsellers":
          return (
            Number(hasFlag(b, "isBestseller")) -
            Number(hasFlag(a, "isBestseller"))
          );

        case "newest":
        default:
          // ISO 8601 dates sort correctly as strings
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [filteredProducts, selectedSort, hasFlag]);

  useEffect(() => {
    const footer = document.querySelector("[data-mobile-filter-footer]");
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHideFloatingFilterButton(entry.isIntersecting);
      },
      {
        threshold: 0,
      }
    );

    observer.observe(footer);

    return () => observer.disconnect();
  }, []);

  // activeCollection is a handle — show the collection's real title
  const activeCollectionTitle = activeCollection
    ? collections.find((c) => c.handle === activeCollection)?.title ?? null
    : null
  const pageTitle = activeCollectionTitle ?? "The Collection"

  const gridClass = density === "comfortable"
    ? "grid-cols-1 sm:grid-cols-3"
    : "grid-cols-2 sm:grid-cols-4"


  return (
    <div className="bg-background">

      {/* Heading — compact so the first row of products is visible without scrolling */}
      <div className="container-site flex items-baseline gap-3 pt-8 pb-4 lg:pt-10">
        <h1 className="text-heading-md font-light mb-0">{pageTitle}</h1>
        <span className="text-xs uppercase tracking-widest text-muted-foreground">
          {sortedProducts.length} {sortedProducts.length === 1 ? "piece" : "pieces"}
        </span>
      </div>

      {/* Toolbar — one quiet style: small uppercase labels, no boxes */}
      <div
        className="sticky z-40 border-y border-border bg-background/95 backdrop-blur-sm"
        style={{ top: "var(--header-height)" }}
      >
        <div className="container-site">
          <div className="h-14 flex items-center justify-between gap-4">

            {/* Left — desktop only */}
            <div className="hidden lg:flex items-center gap-10">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                aria-expanded={isFilterOpen}
                className="px-0 hover:bg-transparent hover:text-muted-foreground"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {isFilterOpen ? "Hide Filters" : "Filters"}
                {activeFilterCount > 0 && !isFilterOpen && (
                  <span className="flex h-4 min-w-4 items-center justify-center bg-primary px-1 text-2xs text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
              <FiltersPanel
                collections={collections}
                activeCollection={activeCollection}
              />
            </div>

            {/* Mobile left — collection name only */}
            <p className="lg:hidden text-xs uppercase tracking-widest text-foreground">
              {activeCollectionTitle ?? "All Products"}
            </p>

            {/* Right — always visible */}
            <div className="flex items-center gap-6">
              <SortControl value={selectedSort} onChange={setSelectedSort} />
              <ViewToggle value={density} onChange={setDensity} />
            </div>

          </div>
        </div>
      </div>

      {/* Products */}
      <main className="container-site py-8 pb-24">
        <div className="flex">

          {/* Filter sidebar — animates width */}
          <aside
            className="hidden lg:block shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out sticky self-start"
            style={{
              top: "var(--sticky-offset)",
              width: isFilterOpen ? FILTER_WIDTH : 0,
            }}
          >
            <div
              className="pr-8 overflow-y-auto"
              style={{
                width: FILTER_WIDTH,
                maxHeight: "calc(100vh - var(--sticky-offset))",
              }}
            >
              <FilterSidebar
                edits={filterData.edits}
                fabrics={filterData.fabrics}
                sizes={filterData.sizes}
                colors={filterData.colors}
                selectedEdits={edits}
                setSelectedEdits={setEdits}
                selectedFabric={fabric}
                setSelectedFabric={setFabric}
                selectedSizes={sizes}
                setSelectedSizes={setSizes}
                selectedColors={colors}
                setSelectedColors={setColors}
                selectedPrice={priceRange}
                setSelectedPrice={setPriceRange}
                priceBounds={priceBounds}
                currency={currency}
                activeCount={activeFilterCount}
                onClearAll={clearAllFilters}
              />
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1 min-w-0">
            <ActiveFilters chips={activeFilterChips} onClearAll={clearAllFilters} />

            {sortedProducts.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-muted-foreground">
                  No products match your filters.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="mt-4 text-small text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className={`grid items-stretch gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-12 ${gridClass}`}>
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    density={density}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile filter sheet */}
      <MobileFilterSheet
        open={isMobileFilterOpen}
        onOpenChange={setIsMobileFilterOpen}
        collections={collections}
        activeCollection={activeCollection}
        edits={filterData.edits}
        fabrics={filterData.fabrics}
        sizes={filterData.sizes}
        colors={filterData.colors}
        selectedEdits={edits}
        setSelectedEdits={setEdits}
        selectedFabric={fabric}
        setSelectedFabric={setFabric}
        selectedSizes={sizes}
        setSelectedSizes={setSizes}
        selectedColors={colors}
        setSelectedColors={setColors}
        selectedPrice={priceRange}
        setSelectedPrice={setPriceRange}
        priceBounds={priceBounds}
        currency={currency}
        activeCount={activeFilterCount}
        onClearAll={clearAllFilters}
      />

      {/* Mobile floating filter button */}
      <button
        onClick={() => setIsMobileFilterOpen(true)}
        className={`fixed left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 bg-forest-900 px-5 py-3 text-sm font-medium text-white shadow-lg transition-all duration-300 active:scale-95 lg:hidden ${hideFloatingFilterButton
          ? "pointer-events-none translate-y-4 opacity-0"
          : "bottom-[calc(1.5rem+env(safe-area-inset-bottom))] opacity-100"
          }`}
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
      </button>
    </div>
  )

}