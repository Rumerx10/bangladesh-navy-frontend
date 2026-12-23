"use client";

import {
  CHART_VIEWBOX,
  chartIndexAreas,
  IChartArea,
} from "@/src/data/chartIndexAreas";
import { useGet } from "@/src/hooks/useGet";
import {
  IProduct,
  PRODUCT_CATEGORY_LABELS,
} from "@/src/components/admin/ContentManagement/products/types";
import { SearchIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import ChartInfoDialog from "../products/ChartInfoDialog";
import {
  normaliseChartCode,
  useInactiveProducts,
} from "../products/useInactiveProducts";

const IMAGE_SRC = "/chart/chart-index.jpg";

/** Outline every hotspot to calibrate coordinates against the printed rectangles. */
const DEBUG_OUTLINES = false;

const chartLabel = (area: IChartArea) =>
  area.int ? `${area.number} (${area.int})` : area.number;

const formatChartDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "2-digit",
      })
    : undefined;

const ChartIndexMap = () => {
  const [hovered, setHovered] = useState<IChartArea | null>(null);
  const [selected, setSelected] = useState<IChartArea | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [imgMissing, setImgMissing] = useState(false);
  const [query, setQuery] = useState("");
  const [searchedNumber, setSearchedNumber] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Product for the currently selected chart, fetched on demand (by chart
  // code) rather than pulling the entire product catalogue up front.
  const { data: selectedProductData } = useGet<IProduct>(
    `/product/${selected?.number}`,
    ["product-detail", selected?.number ?? ""],
    undefined,
    { enabled: selected !== null }
  );
  const selectedProduct = selectedProductData?.data;

  // Charts whose product an admin has switched off are left off the index.
  const { inactiveCodes } = useInactiveProducts("PAPPER_CHART");
  const visibleAreas = useMemo(
    () =>
      chartIndexAreas.filter(
        (a) => !inactiveCodes.has(normaliseChartCode(a.number))
      ),
    [inactiveCodes]
  );

  // Largest rectangles first so the smallest (most specific) chart renders
  // on top and wins hover/click where coverage areas overlap.
  const areas = useMemo(
    () => [...visibleAreas].sort((a, b) => b.w * b.h - a.w * a.h),
    [visibleAreas]
  );

  // One entry per chart number (1511 has two panels), sorted ascending.
  const uniqueCharts = useMemo(() => {
    const byNumber = new Map<string, IChartArea>();
    for (const a of visibleAreas) {
      if (!byNumber.has(a.number)) byNumber.set(a.number, a);
    }
    return [...byNumber.values()].sort(
      (a, b) => Number(a.number) - Number(b.number)
    );
  }, [visibleAreas]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    const starts = uniqueCharts.filter((a) => a.number.startsWith(q));
    const contains = uniqueCharts.filter(
      (a) => !a.number.startsWith(q) && a.number.includes(q)
    );
    return [...starts, ...contains].slice(0, 8);
  }, [query, uniqueCharts]);

  const selectResult = (area: IChartArea) => {
    setSearchedNumber(area.number);
    setQuery(area.number);
    setDropdownOpen(false);
    // The chart is taller than the screen, so bring the match into view.
    document
      .getElementById(`chart-area-${area.number}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const clearSearch = () => {
    setQuery("");
    setSearchedNumber(null);
    setDropdownOpen(false);
  };

  useEffect(() => {
    const probe = new window.Image();
    probe.onerror = () => setImgMissing(true);
    probe.src = IMAGE_SRC;
  }, []);

  return (
    // The chart fills the container, lined up with the search bar above it, and
    // takes whatever height its own proportions need, so the page scrolls.
    <section className="mt-25 mb-10 w-full">
      {/* Toolbar: chart number search */}
      <div className="relative z-20 bg-card px-4 py-2.5">
        <div className="container px-4 mx-auto flex items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              inputMode="numeric"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => query.trim() && setDropdownOpen(true)}
              onBlur={() => setDropdownOpen(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) selectResult(results[0]);
                if (e.key === "Escape") clearSearch();
              }}
              placeholder="Search paper charts…"
              aria-label="Search chart by number"
              className="h-10 w-full rounded-full border border-border bg-card pr-9 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-pBlue focus:ring-2 focus:ring-pBlue/20"
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:text-pBlue"
              >
                <XIcon className="h-4 w-4" />
              </button>
            )}

            {dropdownOpen && query.trim() && (
              <ul
                className="absolute top-11 right-0 left-0 z-30 max-h-64 overflow-auto rounded-lg border border-border bg-card py-1 shadow-xl"
                onMouseDown={(e) => e.preventDefault()}
              >
                {results.length > 0 ? (
                  results.map((area) => (
                    <li key={area.number}>
                      <button
                        type="button"
                        onClick={() => selectResult(area)}
                        className="flex w-full items-baseline gap-2 px-3 py-2 text-left transition-colors hover:bg-light"
                      >
                        <span className="text-sm font-bold text-pBlue">
                          {area.number}
                        </span>
                        {area.int && (
                          <span className="text-xs text-muted-foreground">
                            ({area.int})
                          </span>
                        )}
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="px-3 py-2 text-sm text-muted-foreground">
                    No chart matches “{query.trim()}”
                  </li>
                )}
              </ul>
            )}
          </div>

          <p className="hidden h-10 items-center rounded-full border px-5 text-xs text-muted-foreground md:flex">
            Hover a rectangle to identify a chart — click it to view details
          </p>
        </div>
      </div>

      <div className="px-4 pt-4 lg:pt-6">
        <div className="container mx-auto px-4">
          <div
            className="relative w-full select-none"
            onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
          >
            {imgMissing && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="max-w-md rounded-lg border border-dashed border-input bg-light p-6 text-center text-sm text-secondary-foreground">
                  Chart index image not found. Place the image at
                  <span className="mx-1 font-medium text-pBlue">
                    public/chart/chart-index.jpg
                  </span>
                  and reload.
                </p>
              </div>
            )}

            {/*
          The raster map and the hotspot rects live inside ONE svg sharing
          the same viewBox coordinate space, so the buttons are bound to the
          image pixels by construction — they cannot drift apart at any
          window size or browser zoom level.
        */}
            <svg
              viewBox={`0 0 ${CHART_VIEWBOX.w} ${CHART_VIEWBOX.h}`}
              className="block h-auto w-full"
              role="img"
              aria-label="Index of Bangladesh Navy hydrographic charts covering the coast from Khulna to Cox's Bazar"
            >
              <image
                href={IMAGE_SRC}
                x={0}
                y={0}
                width={CHART_VIEWBOX.w}
                height={CHART_VIEWBOX.h}
                preserveAspectRatio="none"
              />
              {areas.map((area, i) => {
                const searched = area.number === searchedNumber;
                const active =
                  hovered === area || selected === area || searched;
                return (
                  <rect
                    key={`${area.number}-${i}`}
                    id={
                      uniqueCharts.includes(area)
                        ? `chart-area-${area.number}`
                        : undefined
                    }
                    x={area.x}
                    y={area.y}
                    width={area.w}
                    height={area.h}
                    fill={active ? "rgba(147, 51, 234, 0.22)" : "transparent"}
                    stroke={
                      active
                        ? "#7e22ce"
                        : DEBUG_OUTLINES
                          ? "rgba(220, 38, 38, 0.6)"
                          : "none"
                    }
                    strokeWidth={searched ? 3.5 : 2.5}
                    vectorEffect="non-scaling-stroke"
                    pointerEvents="all"
                    role="button"
                    tabIndex={0}
                    aria-label={`Chart ${chartLabel(area)}`}
                    className={`cursor-pointer outline-none focus-visible:stroke-pBlue ${
                      searched ? "animate-pulse" : ""
                    }`}
                    onMouseEnter={() => setHovered(area)}
                    onMouseLeave={() =>
                      setHovered((prev) => (prev === area ? null : prev))
                    }
                    onClick={() => setSelected(area)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(area);
                      }
                    }}
                  />
                );
              })}
            </svg>

            {/* Cursor-following identifier */}
            {hovered && (
              <div
                className="pointer-events-none fixed z-40 rounded-md bg-brand-navy px-3 py-1.5 text-xs font-semibold text-white shadow-lg"
                style={{ left: cursor.x + 14, top: cursor.y + 14 }}
              >
                Chart {chartLabel(hovered)}
              </div>
            )}
          </div>
        </div>
      </div>

      <ChartInfoDialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        image={selectedProduct?.images?.[0]}
        imageBadge={selected ? `Chart ${selected.number}` : undefined}
        imageBadgeSecondary={selected?.int}
        heading={selectedProduct?.nameEn}
        subheading={
          selectedProduct
            ? [
                selectedProduct.geographicLocation ?? "Bay of Bengal",
                selectedProduct.category &&
                  PRODUCT_CATEGORY_LABELS[selectedProduct.category],
              ]
                .filter(Boolean)
                .join(" · ")
            : undefined
        }
        specs={[
          { label: "Scale", value: selectedProduct?.scale },
          { label: "Projection", value: selectedProduct?.projection },
          {
            label: "Published",
            value: formatChartDate(selectedProduct?.publicationDate),
          },
          { label: "Edition", value: selectedProduct?.edition },
          {
            label: "Edition Date",
            value: formatChartDate(selectedProduct?.editionDate),
          },
        ]}
        detailsHref={
          selected
            ? `/product-service/paper-charts/${selected.number}`
            : undefined
        }
        fallback={
          selected
            ? {
                label: "Serial Number",
                value: selected.number,
                note: selected.int,
              }
            : undefined
        }
      />
    </section>
  );
};

export default ChartIndexMap;
