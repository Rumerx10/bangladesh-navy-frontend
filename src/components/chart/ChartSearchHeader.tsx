"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useState } from "react";

export interface IChartSearchResult {
  /** Chart or cell number: the row's key, and what `onSelect` receives. */
  number: string;
  /** International number, shown as a small tag. */
  intNo?: string;
  /** Quiet text at the end of the row. */
  hint: string;
}

interface ChartSearchHeaderProps {
  title: string;
  description: string;
  placeholder: string;
  inputLabel: string;
  inputMode?: "numeric" | "text";
  /** What a result is called in the empty message, e.g. "chart". */
  noun: string;
  query: string;
  results: IChartSearchResult[];
  onQueryChange: (query: string) => void;
  onSelect: (number: string) => void;
  onClear: () => void;
}

/** Title band of the chart index pages, with the number search beside it. */
const ChartSearchHeader = ({
  title,
  description,
  placeholder,
  inputLabel,
  inputMode = "text",
  noun,
  query,
  results,
  onQueryChange,
  onSelect,
  onClear,
}: ChartSearchHeaderProps) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const select = (number: string) => {
    setDropdownOpen(false);
    onSelect(number);
  };

  const clear = () => {
    setDropdownOpen(false);
    onClear();
  };

  return (
    <div className="relative z-20 border-b border-[#cfdde7] bg-white px-4 py-5 lg:py-6 dark:border-white/10 dark:bg-[#0b1a2b]">
      <div className="container mx-auto flex flex-col gap-4 px-4 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
        <div>
          <h1 className="text-section-title font-bold text-brand-navy dark:text-white">
            {title}
          </h1>
          <p className="mt-1 text-base text-pretty text-[#4c6178] dark:text-white/75">
            {description}
          </p>
        </div>

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (results[0]) select(results[0].number);
            else if (query.trim()) setDropdownOpen(true);
          }}
          className="relative w-full lg:w-120 lg:shrink-0"
        >
          <div className="flex items-center gap-1 rounded-2xl border border-[#cfdde7] bg-white p-1.5 shadow-[0_10px_28px_-16px_rgb(8_33_63/0.45)] transition-[border-color,box-shadow] duration-200 focus-within:border-[#0a5c9e] focus-within:ring-4 focus-within:ring-[#0a5c9e]/15 dark:border-white/15 dark:bg-[#0d2745] dark:focus-within:border-sky-300 dark:focus-within:ring-sky-300/20">
            <SearchIcon
              aria-hidden
              className="pointer-events-none ml-3 size-5 shrink-0 text-[#0a5c9e] dark:text-sky-300"
            />
            <input
              type="text"
              inputMode={inputMode}
              autoComplete="off"
              value={query}
              onChange={(e) => {
                onQueryChange(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => query.trim() && setDropdownOpen(true)}
              onBlur={() => setDropdownOpen(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") clear();
              }}
              placeholder={placeholder}
              aria-label={inputLabel}
              className="h-11 min-w-0 flex-1 bg-transparent px-2 text-base text-ellipsis text-brand-navy outline-none placeholder:text-[#587086] dark:text-white dark:placeholder:text-white/65"
            />
            {query && (
              <button
                type="button"
                onClick={clear}
                aria-label="Clear search"
                className="grid size-9 shrink-0 place-items-center rounded-full text-[#4c6178] transition-colors hover:bg-[#edf6fa] hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-sky-600 dark:text-white/75 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <XIcon className="size-4" />
              </button>
            )}
            <button
              type="submit"
              className="h-11 shrink-0 rounded-xl bg-[#0a5c9e] px-5 text-base font-semibold text-white transition-[background-color,scale] duration-200 hover:bg-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 active:scale-[0.98] sm:px-7 dark:hover:bg-[#0c6cb9] dark:focus-visible:outline-sky-300"
            >
              Search
            </button>
          </div>

          {dropdownOpen && query.trim() && (
            <ul
              className="scrollbar-modern absolute top-full right-0 left-0 z-30 mt-2 max-h-80 overflow-auto rounded-2xl border border-[#cfdde7] bg-white p-1.5 shadow-2xl dark:border-white/15 dark:bg-[#0d2745]"
              onMouseDown={(e) => e.preventDefault()}
            >
              {results.length > 0 ? (
                results.map((result) => (
                  <li key={result.number}>
                    <button
                      type="button"
                      onClick={() => select(result.number)}
                      className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left transition-colors hover:bg-[#edf6fa] focus-visible:bg-[#edf6fa] focus-visible:outline-none dark:hover:bg-white/8 dark:focus-visible:bg-white/8"
                    >
                      <span className="text-base font-semibold text-brand-navy tabular-nums dark:text-white">
                        {result.number}
                      </span>
                      {result.intNo && (
                        <span className="shrink-0 rounded-md bg-[#cde8f4] px-2 py-0.5 text-xs font-medium text-brand-navy dark:bg-white/10 dark:text-white/85">
                          {result.intNo}
                        </span>
                      )}
                      <span className="ml-auto min-w-0 truncate text-sm text-[#4c6178] dark:text-white/65">
                        {result.hint}
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="px-3 py-4 text-center text-sm text-[#4c6178] dark:text-white/75">
                  No {noun} matches “{query.trim()}”
                </li>
              )}
            </ul>
          )}
        </form>
      </div>
    </div>
  );
};

export default ChartSearchHeader;
