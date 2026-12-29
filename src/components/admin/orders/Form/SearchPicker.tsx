"use client";

import { Button } from "@/src/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/src/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import { useDebounce } from "@/src/hooks/useDebounce";
import { useGet } from "@/src/hooks/useGet";
import { cn } from "@/src/lib/utils";
import { Loader2, type LucideIcon } from "lucide-react";
import { ReactNode, useState } from "react";

/** Results shown per search; narrowing the search finds the rest. */
const RESULT_LIMIT = 8;

interface SearchPickerProps<T> {
  /** A list endpoint, e.g. "/user". */
  endpoint: string;
  queryKey: string[];
  /** Filters sent with every request, e.g. `{ status: "ACTIVE" }`. */
  params?: Record<string, unknown>;
  /** Match here instead of on the server, for a list the API only returns
   *  whole (the product catalogue ignores `search`). Without it, the server
   *  is asked with `search` and pages of RESULT_LIMIT. */
  matches?: (item: T, query: string) => boolean;
  label: string;
  icon: LucideIcon;
  searchPlaceholder: string;
  emptyMessage: string;
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Results to leave out, e.g. admin accounts from a customer search. */
  include?: (item: T) => boolean;
  /** Results shown but not pickable, e.g. a product without a price. */
  isDisabled?: (item: T) => boolean;
  onSelect: (item: T) => void;
}

/** A button that opens a search over an API list. */
const SearchPicker = <T,>({
  endpoint,
  queryKey,
  params,
  matches,
  label,
  icon: Icon,
  searchPlaceholder,
  emptyMessage,
  getKey,
  renderItem,
  include,
  isDisabled,
  onSelect,
}: SearchPickerProps<T>) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data, isFetching } = useGet<T[]>(
    endpoint,
    queryKey,
    matches
      ? params
      : {
          search: debouncedSearch.trim(),
          page: 1,
          limit: RESULT_LIMIT,
          ...params,
        },
    { enabled: open }
  );
  const results = (Array.isArray(data?.data) ? data.data : [])
    .filter(
      (item) =>
        (include?.(item) ?? true) && (matches?.(item, search.trim()) ?? true)
    )
    .slice(0, RESULT_LIMIT);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full cursor-pointer justify-start gap-2 bg-card font-normal text-muted-foreground"
        >
          <Icon className="size-4" />
          {/* the button doesn't wrap, so a label wider than it ends in "…" */}
          <span className="min-w-0 truncate">{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        // at least 18rem for the results, but never wider than the screen
        className="w-(--radix-popover-trigger-width) min-w-[min(18rem,100vw_-_2rem)] p-0"
      >
        {/* Matching happens above (on the server or in `matches`), so the
            list isn't filtered again here */}
        <Command shouldFilter={false}>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder={searchPlaceholder}
          />
          <CommandList>
            {isFetching && results.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Searching…
              </div>
            ) : (
              <CommandEmpty>{emptyMessage}</CommandEmpty>
            )}
            {results.length > 0 && (
              <CommandGroup>
                {results.map((item) => (
                  <CommandItem
                    key={getKey(item)}
                    value={getKey(item)}
                    disabled={isDisabled?.(item)}
                    className={cn("cursor-pointer", isFetching && "opacity-70")}
                    onSelect={() => {
                      onSelect(item);
                      setOpen(false);
                      setSearch("");
                    }}
                  >
                    {renderItem(item)}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default SearchPicker;
