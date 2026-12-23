"use client";

import { searchTabs } from "@/src/data/homeData";
import { chartIndexAreas, IChartArea } from "@/src/data/chartIndexAreas";
import { encHotspotAreas, IEncCell } from "@/src/data/encIndexAreas";
import { IPublication } from "@/src/components/admin/ContentManagement/publications/types";
import { INotice } from "@/src/components/notices/types";
import { ITidalStation } from "@/src/components/tide-tables/types";
import { useGet } from "@/src/hooks/useGet";
import {
  normaliseChartCode,
  useInactiveProducts,
} from "@/src/components/products/useInactiveProducts";
import { useDebounce } from "@/src/hooks/useDebounce";
import { motion } from "framer-motion";
import {
  Bell,
  BookOpen,
  Loader2,
  Map as MapIcon,
  MonitorSmartphone,
  Search,
  Waves,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import Container from "@/src/components/shared/Container";

type ResultCategory =
  "paper-chart" | "enc-chart" | "tide" | "notice" | "publication";

interface SearchResult {
  key: string;
  category: ResultCategory;
  title: string;
  subtitle?: string;
  href: string;
  external?: boolean;
}

const CATEGORY_META: Record<
  ResultCategory,
  { label: string; icon: typeof MapIcon }
> = {
  "paper-chart": { label: "Paper Charts", icon: MapIcon },
  "enc-chart": { label: "Electronic Charts", icon: MonitorSmartphone },
  tide: { label: "Tide Tables", icon: Waves },
  notice: { label: "Notices to Mariners", icon: Bell },
  publication: { label: "Publications", icon: BookOpen },
};

/** Which result categories each search tab pulls suggestions from. */
const TAB_CATEGORIES: Record<string, ResultCategory[]> = {
  all: ["paper-chart", "enc-chart", "tide", "notice", "publication"],
  charts: ["paper-chart", "enc-chart"],
  tides: ["tide"],
  notices: ["notice"],
  publication: ["publication"],
};

/** Where the "Search" button / no-results CTA sends the user for each tab. */
const TAB_FALLBACK_HREF: Record<string, string> = {
  all: "/product-service",
  charts: "/product-service",
  tides: "/product-service/tide-tables",
  notices: "/important-notice/notices",
  publication: "/important-notice/publications",
};

const chartLabel = (area: IChartArea) =>
  area.int ? `Chart ${area.number} (${area.int})` : `Chart ${area.number}`;

const cellLabel = (cell: IEncCell) =>
  cell.intNo ? `${cell.cellNo} (${cell.intNo})` : cell.cellNo;

const MaritimeSearch = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const q = query.trim().toLowerCase();
  const debouncedQuery = useDebounce(query.trim(), 300);
  const showDropdown = isFocused && q.length > 0;

  // Closing is driven by a pointerdown outside this wrapper rather than by the
  // input's own `blur`. Blur was the reason a tap on a suggestion did nothing
  // on a phone: dismissing the on-screen keyboard blurs the input, and the
  // dropdown was being torn down on a timer before the tap's `click` ever
  // reached the <Link>. An explicit outside check has no such race — the list
  // stays mounted until the pointer genuinely lands somewhere else.
  useEffect(() => {
    if (!showDropdown) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [showDropdown]);

  const categories = TAB_CATEGORIES[activeTab] ?? TAB_CATEGORIES.all;
  const needs = (category: ResultCategory) => categories.includes(category);

  // Products an admin has switched off never surface as results — their
  // detail pages 404.
  const { inactiveIds, inactiveCodes } = useInactiveProducts();

  // Paper charts & ENC cells are static catalogues — filtered client-side,
  // no network round-trip needed.
  const uniquePaperCharts = useMemo(() => {
    const byNumber = new Map<string, IChartArea>();
    for (const area of chartIndexAreas) {
      if (inactiveCodes.has(normaliseChartCode(area.number))) continue;
      if (!byNumber.has(area.number)) byNumber.set(area.number, area);
    }
    return [...byNumber.values()];
  }, [inactiveCodes]);

  const paperChartResults = useMemo<SearchResult[]>(() => {
    if (!q || !needs("paper-chart")) return [];
    return uniquePaperCharts
      .filter(
        (area) =>
          area.number.toLowerCase().includes(q) ||
          area.int?.toLowerCase().includes(q)
      )
      .map((area) => ({
        key: `paper-chart-${area.number}`,
        category: "paper-chart" as const,
        title: chartLabel(area),
        subtitle: "Paper Chart",
        href: `/product-service/paper-charts/${area.number}`,
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, activeTab, uniquePaperCharts]);

  const encChartResults = useMemo<SearchResult[]>(() => {
    if (!q || !needs("enc-chart")) return [];
    return encHotspotAreas
      .filter((cell) => !inactiveCodes.has(normaliseChartCode(cell.cellNo)))
      .filter(
        (cell) =>
          cell.cellNo.toLowerCase().includes(q) ||
          cell.nationalNo.toLowerCase().includes(q) ||
          cell.title.toLowerCase().includes(q) ||
          cell.intNo?.toLowerCase().includes(q)
      )
      .map((cell) => ({
        key: `enc-chart-${cell.cellNo}`,
        category: "enc-chart" as const,
        title: cell.title,
        subtitle: cellLabel(cell),
        href: `/product-service/electronic-navigational-charts/${cell.cellNo}`,
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, activeTab, inactiveCodes]);

  const { data: tidalData, isLoading: tidesLoading } = useGet<ITidalStation[]>(
    "/tidal-station/list",
    ["tidal-station-list"],
    undefined,
    {
      enabled: showDropdown && needs("tide"),
    }
  );

  const tideResults = useMemo<SearchResult[]>(() => {
    if (!q || !needs("tide")) return [];
    const stations = Array.isArray(tidalData?.data) ? tidalData.data : [];
    return stations
      .filter(
        (station) =>
          station.status === "ACTIVE" &&
          station.product?.id &&
          !inactiveIds.has(station.product.id)
      )
      .filter(
        (station) =>
          station.product?.nameEn.toLowerCase().includes(q) ||
          station.generalArea.toLowerCase().includes(q) ||
          station.location.toLowerCase().includes(q)
      )
      .map((station) => ({
        key: `tide-${station.id}`,
        category: "tide" as const,
        title: station.product?.nameEn ?? station.location,
        subtitle: station.generalArea,
        href: `/product-service/tide-tables/${station.product?.id}`,
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, activeTab, tidalData, inactiveIds]);

  const { data: noticeData, isLoading: noticesLoading } = useGet<INotice[]>(
    "/notice-management/list",
    ["notice-management-list"],
    undefined,
    { enabled: showDropdown && needs("notice") }
  );

  const noticeResults = useMemo<SearchResult[]>(() => {
    if (!q || !needs("notice")) return [];
    const notices = Array.isArray(noticeData?.data) ? noticeData.data : [];
    return notices
      .filter((notice) => notice.status === "ACTIVE")
      .filter(
        (notice) =>
          notice.titleEn.toLowerCase().includes(q) ||
          notice.titleBn?.toLowerCase().includes(q) ||
          notice.noticeNumber.toLowerCase().includes(q)
      )
      .map((notice) => ({
        key: `notice-${notice.id}`,
        category: "notice" as const,
        title: notice.titleEn,
        subtitle: notice.noticeNumber,
        href: notice.pdfUrl ?? "/important-notice/notices",
        external: Boolean(notice.pdfUrl),
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, activeTab, noticeData]);

  const { data: publicationData, isLoading: publicationsLoading } = useGet<
    IPublication[]
  >(
    "/publication",
    ["publication-search", debouncedQuery],
    { search: debouncedQuery, limit: "5", status: "ACTIVE" },
    {
      enabled:
        showDropdown && needs("publication") && debouncedQuery.length > 0,
    }
  );

  const publicationResults = useMemo<SearchResult[]>(() => {
    if (!q || !needs("publication")) return [];
    const publications = Array.isArray(publicationData?.data)
      ? publicationData.data
      : [];
    return publications.map((publication) => ({
      key: `publication-${publication.id}`,
      category: "publication" as const,
      title: publication.titleEn,
      subtitle: publication.code,
      href: "/how-to-collect",
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, activeTab, publicationData]);

  const resultsByCategory: Record<ResultCategory, SearchResult[]> = {
    "paper-chart": paperChartResults,
    "enc-chart": encChartResults,
    tide: tideResults,
    notice: noticeResults,
    publication: publicationResults,
  };

  const maxPerCategory = activeTab === "all" ? 3 : 8;
  const groups = categories
    .map((category) => ({
      category,
      items: resultsByCategory[category].slice(0, maxPerCategory),
    }))
    .filter((group) => group.items.length > 0);

  const totalResults = groups.reduce((sum, g) => sum + g.items.length, 0);

  const isLoading =
    (needs("tide") && tidesLoading) ||
    (needs("notice") && noticesLoading) ||
    (needs("publication") && publicationsLoading && debouncedQuery.length > 0);

  const closeDropdown = () => {
    setQuery("");
    setIsFocused(false);
  };

  const handleSearch = () => {
    if (query.trim()) {
      const fallback = TAB_FALLBACK_HREF[activeTab] ?? "/product-service";
      router.push(`${fallback}?search=${encodeURIComponent(query.trim())}`);
      closeDropdown();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsFocused(false);
      return;
    }
    if (e.key === "Enter") {
      const firstResult = groups[0]?.items[0];
      if (firstResult && !firstResult.external) {
        router.push(firstResult.href);
        closeDropdown();
      } else {
        handleSearch();
      }
    }
  };

  return (
    // The search sits in the middle of a photo of a survey ship, under a navy
    // shade that keeps the text readable where it crosses the hull. No
    // `overflow-hidden` here: the search dropdown has to escape the section's
    // bottom edge to be readable. The height grows with the screen, as the
    // photo does.
    <section className="relative flex min-h-[calc(17.6rem+42vw)] items-center bg-[#08213f] py-16 md:min-h-[calc(17.7rem+27vw)] lg:min-h-[calc(19.2rem+27vw)]">
      <Image
        src="/heroImages/search-survey-ship.webp"
        alt=""
        fill
        sizes="100vw"
        className="pointer-events-none object-cover object-[50%_72%]"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#08213f]/60 dark:bg-[#04101f]/75" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(4_16_31/0.45),transparent_70%)]" />
      <Container className="relative">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-section-title font-bold text-balance text-white">
            Find Maritime Resources
          </h2>
          <p className="mt-2 mb-6 text-base text-pretty text-white/90">
            Search our comprehensive database of charts, notices, and data
          </p>
          {/* One bar: what to search in, the search box and its button */}
          <div
            ref={wrapRef}
            className="relative rounded-2xl bg-white p-2 shadow-[0_20px_45px_-15px_rgb(4_16_31/0.6)] focus-within:ring-4 focus-within:ring-white/35 dark:bg-[#0d2745]"
          >
            <div className="flex items-center gap-1 sm:gap-2">
              <Select value={activeTab} onValueChange={setActiveTab}>
                <SelectTrigger
                  aria-label="Search in"
                  className="shrink-0 cursor-pointer rounded-xl border-0 px-3 text-sm font-semibold text-brand-navy shadow-none transition-colors hover:bg-[#edf6fa] focus-visible:ring-2 focus-visible:ring-[#0a5c9e] h-12 sm:h-13 sm:min-w-36 sm:px-4 sm:text-base dark:bg-transparent dark:text-white dark:hover:bg-white/8 dark:focus-visible:ring-sky-300"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  // Straight on to typing once a category is picked
                  onCloseAutoFocus={(event) => {
                    event.preventDefault();
                    inputRef.current?.focus();
                  }}
                  className="rounded-xl"
                >
                  {searchTabs.map((tab) => (
                    <SelectItem
                      key={tab.id}
                      value={tab.id}
                      className="min-h-11 cursor-pointer rounded-lg pl-3 text-base"
                    >
                      {tab.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span
                aria-hidden
                className="h-7 w-px shrink-0 bg-[#cfdde7] dark:bg-white/20"
              />
              <div className="relative min-w-0 flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  aria-label="Search maritime resources"
                  placeholder="Search resources..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onKeyDown={handleKeyDown}
                  className="h-12 w-full rounded-xl bg-transparent pr-11 pl-3 text-base text-ellipsis text-brand-navy placeholder:text-[#587086] placeholder-shown:pr-3 focus:outline-none sm:h-13 sm:text-lg dark:text-white dark:placeholder:text-white/65"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-light-dark hover:text-secondary-foreground"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleSearch}
                aria-label="Search"
                className="inline-flex h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0a5c9e] px-3 text-base font-semibold text-white transition-[background-color,scale] duration-200 hover:bg-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 active:scale-[0.98] sm:h-13 sm:px-8 dark:focus-visible:outline-sky-300"
              >
                <Search size={20} className="sm:hidden" />
                <span className="hidden sm:inline">Search</span>
              </button>
            </div>

            {/* Search dropdown */}
            {showDropdown && (
              <div
                // Keeps focus (and the on-screen keyboard) on the input while a
                // result is tapped. Without it the browser treats the first tap
                // as "dismiss the keyboard" — iOS Safari swallows it outright,
                // and elsewhere the viewport resize shifts the row out from
                // under the finger, so the tap lands on nothing. Preventing the
                // default here does not stop the `click`, so the <Link> still
                // navigates; it only stops the focus change.
                onMouseDown={(e) => e.preventDefault()}
                className="scrollbar-modern absolute top-full left-0 right-0 z-50 mt-2 max-h-104 overflow-x-hidden overflow-y-auto rounded-2xl border border-border bg-card text-left shadow-2xl"
              >
                {totalResults > 0 ? (
                  <>
                    {groups.map((group) => {
                      const meta = CATEGORY_META[group.category];
                      const Icon = meta.icon;
                      return (
                        <div key={group.category}>
                          {activeTab === "all" && (
                            <p className="px-4 pt-3 pb-1 text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
                              {meta.label}
                            </p>
                          )}
                          {group.items.map((item) =>
                            item.external ? (
                              <a
                                key={item.key}
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3.5 px-4 py-3 hover:bg-light transition-colors border-b border-border last:border-b-0"
                                onClick={closeDropdown}
                              >
                                <div className="w-10 h-10 rounded-lg bg-linear-to-br from-brand-navy to-brand-blue flex items-center justify-center shrink-0">
                                  <Icon size={18} className="text-white/80" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-foreground truncate">
                                    {item.title}
                                  </p>
                                  {item.subtitle && (
                                    <p className="text-xs text-muted-foreground truncate">
                                      {item.subtitle}
                                    </p>
                                  )}
                                </div>
                              </a>
                            ) : (
                              <Link
                                key={item.key}
                                href={item.href}
                                className="flex items-center gap-3.5 px-4 py-3 hover:bg-light transition-colors border-b border-border last:border-b-0"
                                onClick={closeDropdown}
                              >
                                <div className="w-10 h-10 rounded-lg bg-linear-to-br from-brand-navy to-brand-blue flex items-center justify-center shrink-0">
                                  <Icon size={18} className="text-white/80" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-foreground truncate">
                                    {item.title}
                                  </p>
                                  {item.subtitle && (
                                    <p className="text-xs text-muted-foreground truncate">
                                      {item.subtitle}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            )
                          )}
                        </div>
                      );
                    })}
                    {isLoading && (
                      <p className="flex items-center gap-2 px-4 py-2 text-xs text-muted-foreground">
                        <Loader2 size={12} className="animate-spin" />
                        Searching…
                      </p>
                    )}
                    <button
                      onClick={handleSearch}
                      className="w-full px-4 py-3 text-sm font-medium text-liteBlue bg-light hover:bg-light-dark transition-colors text-center cursor-pointer"
                    >
                      View all results for &quot;{query}&quot;
                    </button>
                  </>
                ) : isLoading ? (
                  <p className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-secondary-foreground">
                    <Loader2 size={14} className="animate-spin" />
                    Searching…
                  </p>
                ) : (
                  <div className="px-4 py-6 text-center">
                    <p className="text-sm text-secondary-foreground">
                      No results found for &quot;{query}&quot;
                    </p>
                    <button
                      onClick={handleSearch}
                      className="mt-2 text-sm text-liteBlue font-medium hover:underline cursor-pointer"
                    >
                      Search in product catalog →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </Container>
    </section>
  );
};

export default MaritimeSearch;
