import { Plus, Search } from "lucide-react";
import { ReactNode } from "react";

import { clearFilters } from "@/src/lib/redux/features/filter/filterSlice";
import { useAppDispatch } from "@/src/lib/redux/hooks";
import { cn } from "@/src/lib/utils";
import { usePathname, useRouter } from "next/navigation";
import Pagination from "../shared/Pagination";
import Paragraph from "../shared/Paragraph";
import StatusFilter from "../shared/StatusFilter/StatusFilter";
import TableTopBarHeader from "../shared/TableTopBarHeader";
import { Button } from "./button";
import { Input } from "./input";
import { Skeleton } from "./skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

// Types
export interface ColumnDef<T> {
  header: string;
  accessorKey: keyof T;
  sortable?: boolean;
  /** Line figures up on their last digit. */
  align?: "right";
  /** Width in px, for a column its header doesn't size well (COLUMN_WIDTHS).
   *  On a wide screen every column grows in proportion. */
  width?: number;
  cell?: (value: T[keyof T], row: T) => React.ReactNode;
}

/** The table's layout is fixed: columns are sized by what they hold rather
 *  than by the rows that happen to be loaded, so they stay put from page to
 *  page, while loading and during a search. Where they don't fit, the table
 *  scrolls sideways. */
const DEFAULT_COLUMN_WIDTH = 160;
const COLUMN_WIDTHS: Record<string, number> = {
  Action: 172,
  Actions: 160,
  Status: 130,
  Verified: 140,
  Role: 150,
  Type: 150,
  Image: 108,
  Category: 125,
  "Chart Code": 130,
  "Edition Date": 140,
  "Name (EN)": 190,
  Logo: 120,
  Icon: 100,
  "Profile Picture": 150,
  Serial: 100,
  Position: 110,
  Vacancy: 110,
  PDF: 130,
  Price: 105,
  Date: 140,
  Email: 230,
  Phone: 155,
  "First Name": 140,
  "Last Name": 140,
  Title: 220,
  Name: 200,
  Link: 230,
  Description: 240,
  "Title (English)": 220,
  "Title (Bengali)": 220,
  Coordinates: 230,
  "Trainees (BN / Other / Overseas)": 290,
};

const columnWidth = <T,>({ header, width }: ColumnDef<T>) =>
  width ?? COLUMN_WIDTHS[header] ?? DEFAULT_COLUMN_WIDTH;

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  tabs?: {
    name: string;
    route?: string;
  }[];
  isLoading: boolean;
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  setItemsPerPage: ((page: string | number) => void) | undefined;
  createTitle?: string;
  title?: string;
  icon?: ReactNode;
  subtitle?: string;
  searchValue?: string;
  tableTitle?: string;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showSearch?: boolean;
  isShowStatus?: boolean;
  searchPlaceholder?: string;
  setIsModalOpen?: (isOpen: boolean) => void;
  IsCreate?: boolean;
  routeURL?: string;
  setSelectedId?: (id: string) => void;
  options?: { value: string; label: string }[];
  rightComponents?: ReactNode;
  /** Filter controls (e.g. category tabs) shown left of the search box. */
  toolbarStart?: ReactNode;
  statusOptions?: { label: string; value: string }[];
  /** "glass" lets the admin chart show through. "solid" is a plain card with
   *  shorter rows, for figures that need to be read closely; it leaves the
   *  page heading to the page. */
  surface?: "glass" | "solid";
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  data,
  tabs = [],
  isLoading,
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  setItemsPerPage,
  title,
  setIsModalOpen,
  IsCreate = false,
  createTitle = "Create",
  routeURL,
  showSearch = true,
  searchValue,
  tableTitle,
  onSearchChange,
  searchPlaceholder = "Searching...",
  rightComponents,
  toolbarStart,
  statusOptions,
  isShowStatus = true,
  surface = "glass",
  emptyMessage = "No data found",
}: DataTableProps<T>) {
  const isSolid = surface === "solid";
  const dispatch = useAppDispatch();
  const router = useRouter();
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const pathname = usePathname();

  // The matches may fill fewer pages than the full list, so staying on page 3
  // would ask for a page that isn't there and show "No data found".
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (currentPage !== 1) onPageChange(1);
    onSearchChange?.(event);
  };

  return (
    <>
      <div
        className={cn(
          "flex flex-col lg:flex-row lg:items-center gap-3 mb-6",
          isSolid && !title && !IsCreate && "hidden"
        )}
      >
        <TableTopBarHeader title={title} />

        {IsCreate && (
          <Button
            className="text-white font-inter text-sm font-medium bg-primary hover:bg-primary/70 h-11 gap-1 px-6! mb-3 lg:mb-0"
            onClick={() => {
              if (routeURL) {
                router.push(routeURL);
              } else if (setIsModalOpen) {
                setIsModalOpen(true);
              }
            }}
          >
            <Plus className="text-2xl! text-white" /> {createTitle}
          </Button>
        )}
      </div>

      {/* One frosted-glass shell for toolbar, table and pagination — the
          admin canvas's coastal chart reads softly through it. The sections
          inside stay unfilled; a solid fill on any of them would block it. */}
      <div
        className={cn(
          "rounded-xl border",
          isSolid
            ? "border-border bg-card"
            : "border-white/70 bg-transparent shadow-[0_12px_32px_-18px_rgb(0_24_54/0.25)] backdrop-blur-md backdrop-saturate-150 dark:border-white/10"
        )}
      >
        <div className="w-full overflow-x-auto scrollbar-modern">
          <div id="table-tab" className="p-5">
            {toolbarStart ? (
              // Filters on the left, search on the right; stacks on small
              // screens with the search full width.
              <div
                className={cn(
                  "flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4",
                  // the search moves to its own row before it hides a filter
                  isSolid && "lg:flex-wrap"
                )}
              >
                <div className="min-w-0">{toolbarStart}</div>
                <div
                  className={cn(
                    "flex w-full min-w-0 items-center gap-3 lg:w-auto",
                    isSolid && "flex-col sm:flex-row"
                  )}
                >
                  {showSearch && (
                    <div
                      className={cn(
                        "flex h-11 w-full min-w-0 items-center rounded-full border px-3 lg:w-72",
                        isSolid &&
                          "rounded-lg border-input lg:w-60 2xl:w-72 focus-within:border-primary/50 focus-within:ring-[3px] focus-within:ring-primary/15 [&>svg]:size-4.5"
                      )}
                    >
                      <Search className="shrink-0 text-muted-foreground" />
                      <Input
                        placeholder={searchPlaceholder}
                        value={searchValue}
                        onChange={handleSearchChange}
                        className="border-none bg-transparent shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
                      />
                    </div>
                  )}
                  {rightComponents}
                  {isShowStatus && (
                    <StatusFilter
                      statusOptions={statusOptions}
                      onFilterChange={() => onPageChange(1)}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
                {tableTitle && (
                  <Paragraph className="text-sm xl:text-xl  text-secondary-dark font-semibold">
                    {tableTitle}
                  </Paragraph>
                )}
                <div className="flex  items-center gap-3">
                  {tabs.length > 0 ? (
                    <div className="overflow-hidden rounded-sm border border-light-dark h-11">
                      {tabs.map((tab) => (
                        <Button
                          key={tab.name}
                          className={`h-full text-secondary-dark rounded-none cursor-pointer text-sm font-medium  ${
                            pathname === tab.route
                              ? "bg-primary text-white"
                              : "bg-transparent hover:bg-transparent"
                          }`}
                          onClick={() => {
                            router.push(tab.route as string);
                            dispatch(clearFilters());
                          }}
                        >
                          {tab.name}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    showSearch && (
                      <div className="flex bg-white dark:bg-gray-800 items-center border border-light-dark px-3 rounded-[6px] h-11 w-full min-w-0 max-w-60">
                        <Search className="shrink-0 text-muted-foreground" />
                        <Input
                          placeholder={searchPlaceholder}
                          value={searchValue}
                          onChange={handleSearchChange}
                          className="border-none shadow-none focus-visible:ring-0 placeholder:text-muted-foreground bg-transparent"
                        />
                      </div>
                    )
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {tabs.length > 0 && showSearch && (
                    <div className="flex items-center border border-light-dark px-3 rounded-[6px] h-11 w-full min-w-0 max-w-60">
                      <Search className="shrink-0 text-muted-foreground" />
                      <Input
                        placeholder={searchPlaceholder}
                        value={searchValue}
                        onChange={handleSearchChange}
                        className="border-none shadow-none focus-visible:ring-0 placeholder:text-muted-foreground bg-transparent"
                      />
                    </div>
                  )}
                  {rightComponents}
                  {isShowStatus && (
                    <StatusFilter
                      statusOptions={statusOptions}
                      onFilterChange={() => onPageChange(1)}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
          <Table
            className="table-fixed border-collapse"
            style={{
              minWidth: columns.reduce((sum, c) => sum + columnWidth(c), 0),
            }}
          >
            <colgroup>
              {columns.map((column, index) => (
                <col key={index} style={{ width: columnWidth(column) }} />
              ))}
            </colgroup>
            <TableHeader>
              <TableRow
                className={cn(
                  "h-15 border-y border-light-dark/80 bg-light/60",
                  isSolid && "h-11 border-border bg-light"
                )}
              >
                {columns.map((column, index) => (
                  <TableHead
                    key={index}
                    className={cn(
                      "truncate font-medium text-sm text-secondary-dark px-5",
                      isSolid &&
                        "h-11 px-4 text-[13px] text-secondary-foreground first:pl-5 last:pr-5",
                      column.align === "right" && "text-right"
                    )}
                  >
                    {column.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                Array.from({ length: itemsPerPage }).map((_, rowIndex) => (
                  <TableRow
                    className={isSolid ? "h-15" : "h-18"}
                    key={`skeleton-${rowIndex}`}
                  >
                    {columns.map((_, colIndex) => (
                      <TableCell key={colIndex} className="px-5">
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className={cn(
                      "w-full text-center",
                      isSolid ? "h-56 text-secondary-foreground" : "h-[50vh]"
                    )}
                  >
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              ) : (
                data.map((row, rowIndex) => (
                  <TableRow
                    className={cn(
                      "transition-colors hover:bg-primary/4",
                      isSolid ? "h-15" : "h-18"
                    )}
                    key={rowIndex}
                  >
                    {columns.map((column, idx) => {
                      const value = row[column.accessorKey];
                      return (
                        <TableCell
                          key={`${rowIndex}-${idx}-${String(
                            column.accessorKey
                          )}`}
                          // the full text of a value the column cuts short
                          title={
                            !column.cell && typeof value === "string"
                              ? value
                              : undefined
                          }
                          className={cn(
                            "truncate whitespace-nowrap [&_[class*=line-clamp]]:whitespace-normal [&_[class*=line-clamp]]:wrap-anywhere px-5 text-sm text-secondary-gary border-b border-light-dark/80",
                            isSolid && "px-4 py-0 first:pl-5 last:pr-5",
                            column.align === "right" && "text-right"
                          )}
                        >
                          {column?.cell
                            ? column.cell(value, row)
                            : (value as React.ReactNode)}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          itemsPerPage={itemsPerPage}
          totalItems={totalItems}
          onItemsPerPageChange={setItemsPerPage}
          // Table-sized steps. The shared default (6/12/24…) suits card
          // grids; tables start at 10 rows (usePagination), and a size missing
          // from this list leaves the select showing blank.
          pageSizeOptions={[10, 20, 50, 100]}
        />
      </div>
    </>
  );
}
