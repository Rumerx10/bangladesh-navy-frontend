"use client";
import Link from "next/link";
import Image from "next/image";
import { useGet } from "@/src/hooks/useGet";
import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import {
  ENC_VIEWBOX,
  encHotspotAreas,
  IEncCell,
} from "@/src/data/encIndexAreas";

import ChartSearchHeader from "./ChartSearchHeader";
import { IProduct } from "@/src/components/admin/ContentManagement/products/types";
import { useInactiveProducts } from "@/src/components/products/useInactiveProducts";

const IMAGE_SRC = "/chart/enc-index.jpg";

/** Outline every hotspot to calibrate coordinates against the printed rectangles. */
const DEBUG_OUTLINES = false;

const cellLabel = (area: IEncCell) =>
  area.intNo ? `${area.cellNo} (${area.intNo})` : area.cellNo;

/** Normalise a cell number for search: upper-case, no spaces (e.g. "BD5 7453" -> "BD57453"). */
const normalise = (value: string) => value.toUpperCase().replace(/\s+/g, "");

const ElectronicChartMap = () => {
  const [hovered, setHovered] = useState<IEncCell | null>(null);
  const [selected, setSelected] = useState<IEncCell | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [imgMissing, setImgMissing] = useState(false);
  const [query, setQuery] = useState("");
  const [searchedCell, setSearchedCell] = useState<string | null>(null);

  // Product for the currently selected cell, fetched on demand (by ENC cell
  // number) rather than pulling the entire product catalogue up front.
  const { data: selectedProductData } = useGet<IProduct>(
    `/product/${selected?.cellNo}`,
    ["product-detail", selected?.cellNo ?? ""],
    undefined,
    { enabled: selected !== null }
  );

  // Cells whose product an admin has switched off are left off the index.
  const { inactiveCodes } = useInactiveProducts(
    "ELECTRONIC_NAVIGATIONAL_CHART"
  );
  const visibleCells = useMemo(
    () =>
      encHotspotAreas.filter((c) => !inactiveCodes.has(normalise(c.cellNo))),
    [inactiveCodes]
  );

  // Largest rectangles first so the smallest (most specific) cell renders on
  // top and wins hover/click where coverage areas overlap.
  const areas = useMemo(
    () => [...visibleCells].sort((a, b) => b.w * b.h - a.w * a.h),
    [visibleCells]
  );

  // Cells sorted by national number for the search dropdown.
  const allCells = useMemo(
    () =>
      [...visibleCells].sort(
        (a, b) => Number(a.nationalNo) - Number(b.nationalNo)
      ),
    [visibleCells]
  );

  const results = useMemo(() => {
    const q = normalise(query.trim());
    if (!q) return [];
    const matchStart = (c: IEncCell) =>
      normalise(c.cellNo).startsWith(q) || c.nationalNo.startsWith(q);
    const matchAny = (c: IEncCell) =>
      normalise(c.cellNo).includes(q) ||
      c.nationalNo.includes(q) ||
      (c.intNo ? normalise(c.intNo).includes(q) : false) ||
      c.title.toUpperCase().includes(query.trim().toUpperCase());
    const starts = allCells.filter(matchStart);
    const contains = allCells.filter((c) => !starts.includes(c) && matchAny(c));
    return [...starts, ...contains].slice(0, 8);
  }, [query, allCells]);

  const selectResult = (cellNo: string) => {
    setSearchedCell(cellNo);
    setQuery(cellNo);
    // The catalogue is taller than the screen, so bring the match into view.
    document
      .getElementById(`enc-cell-${cellNo}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const clearSearch = () => {
    setQuery("");
    setSearchedCell(null);
  };

  useEffect(() => {
    const probe = new window.Image();
    probe.onerror = () => setImgMissing(true);
    probe.src = IMAGE_SRC;
  }, []);

  return (
    // Same layout as ChartIndexMap: the catalogue fills the container and takes
    // whatever height its own proportions need, so the page scrolls.
    <section className="mt-25 mb-10 w-full">
      <ChartSearchHeader
        title="Electronic Chart Index"
        description="Select a box on the map to see its ENC cell, or search by number or place."
        placeholder="Cell number or place"
        inputLabel="Search ENC cell by number or place"
        noun="cell"
        query={query}
        results={results.map((c) => ({
          number: c.cellNo,
          intNo: c.intNo,
          hint: `${c.nationalNo} · ${c.title}`,
        }))}
        onQueryChange={setQuery}
        onSelect={selectResult}
        onClear={clearSearch}
      />

      <div className="px-4 pt-4 lg:pt-6">
        <div className="container mx-auto px-4">
          <div
            className="relative w-full select-none"
            onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
          >
            {imgMissing && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="max-w-md rounded-lg border border-dashed border-input bg-light p-6 text-center text-sm text-secondary-foreground">
                  ENC catalogue image not found. Place the image at
                  <span className="mx-1 font-medium text-pBlue">
                    public/chart/enc-index.jpg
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
              viewBox={`0 0 ${ENC_VIEWBOX.w} ${ENC_VIEWBOX.h}`}
              className="block h-auto w-full"
              role="img"
              aria-label="Catalogue of Bangladesh Navy Electronic Navigational Chart (ENC) cells covering the coast from Khulna to Cox's Bazar"
            >
              <image
                href={IMAGE_SRC}
                x={0}
                y={0}
                width={ENC_VIEWBOX.w}
                height={ENC_VIEWBOX.h}
                preserveAspectRatio="none"
              />
              {areas.map((area, i) => {
                const searched = area.cellNo === searchedCell;
                const active =
                  hovered === area || selected === area || searched;
                return (
                  <rect
                    key={`${area.cellNo}-${i}`}
                    id={`enc-cell-${area.cellNo}`}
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
                    aria-label={`ENC cell ${cellLabel(area)}`}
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
                {cellLabel(hovered)}
              </div>
            )}
          </div>
        </div>
      </div>

      <EncInfoDialog
        selected={selected}
        product={selectedProductData?.data}
        onClose={() => setSelected(null)}
      />
    </section>
  );
};

export default ElectronicChartMap;

const SpecTile = ({ label, value }: { label: string; value?: string }) => {
  if (!value) return null;
  return (
    <div className="rounded-lg border border-border bg-light px-3 py-2">
      <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold wrap-break-word text-foreground">
        {value}
      </p>
    </div>
  );
};

const EncInfoDialog = ({
  selected,
  product,
  onClose,
}: {
  selected: IEncCell | null;
  product?: IProduct;
  onClose: () => void;
}) => {
  const image = product?.images?.[0];

  return (
    <Dialog
      open={selected !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-pBlue">ENC Cell Information</DialogTitle>
          <DialogDescription>
            Bangladesh Navy Hydrographic &amp; Oceanographic Centre
          </DialogDescription>
        </DialogHeader>

        {selected && product ? (
          <div className="space-y-4">
            {/* Chart preview */}
            {image && (
              <div className="relative h-56 w-full overflow-hidden rounded-xl border border-border bg-linear-to-br from-light to-light-dark">
                <Image
                  src={image}
                  alt={product.nameEn}
                  fill
                  className="object-contain p-2"
                  sizes="(max-width: 640px) 100vw, 448px"
                />
              </div>
            )}

            {/* Cell identity */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-brand-navy px-2.5 py-1 text-sm font-bold text-white">
                {selected.cellNo}
              </span>
              {selected.intNo && (
                <span className="rounded-md bg-liteBlue/10 px-2.5 py-1 text-xs font-semibold text-liteBlue">
                  {selected.intNo}
                </span>
              )}
              <span className="text-xs font-medium text-muted-foreground">
                National No. {selected.nationalNo}
              </span>
            </div>

            {/* Title */}
            <div>
              <h3 className="text-lg leading-snug font-bold text-pBlue">
                {product.nameEn}
              </h3>
              <p className="mt-0.5 text-sm text-secondary-foreground">
                {product.geographicLocation ??
                  "Electronic Navigational Chart (ENC) · Bay of Bengal"}
              </p>
            </div>

            {/* Specifications */}
            <div className="grid grid-cols-2 gap-2">
              <SpecTile label="Scale" value={product.scale ?? undefined} />
              <SpecTile label="Edition" value={product.edition ?? undefined} />
              <SpecTile label="National No." value={selected.nationalNo} />
            </div>

            {/* CTA */}
            <div className="border-t border-border pt-4">
              <Link
                href={`/product-service/electronic-navigational-charts/${selected.cellNo}`}
                className="block w-full rounded-lg bg-brand-navy py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-navy/90"
              >
                View Details
              </Link>
            </div>
          </div>
        ) : (
          selected && (
            <div className="space-y-4">
              <div className="rounded-xl border border-dashed border-border bg-light py-8 text-center">
                <p className="text-2xs font-medium uppercase tracking-wider text-muted-foreground">
                  Cell Number
                </p>
                <p className="mt-1 text-4xl font-extrabold tracking-wide text-pBlue">
                  {selected.cellNo}
                </p>
                {selected.intNo && (
                  <p className="mt-1 text-sm font-semibold text-secondary-foreground">
                    {selected.intNo}
                  </p>
                )}
              </div>
            </div>
          )
        )}
      </DialogContent>
    </Dialog>
  );
};
