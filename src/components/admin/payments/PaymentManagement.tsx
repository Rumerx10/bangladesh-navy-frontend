"use client";

import { PaymentAttemptStatus } from "@/src/components/cart/types/order";
import { DataTable } from "@/src/components/ui/data-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { useDebounce } from "@/src/hooks/useDebounce";
import { useGet } from "@/src/hooks/useGet";
import { usePagination } from "@/src/hooks/usePagination";
import { useSearchDebounce } from "@/src/hooks/useSearchDebounce";
import { cn } from "@/src/lib/utils";
import { useEffect, useState } from "react";
import {
  ATTEMPT_STATUSES,
  ATTEMPT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "./paymentDisplay";
import { LoadError } from "@/src/components/shared/LoadError";
import PaymentSummary from "./PaymentSummary";
import { DownloadReportButton } from "./report/DownloadReportButton";
import GetPaymentColumns from "./TableColumns/PaymentColumns";
import {
  IPaymentFilters,
  ITransaction,
  PAYMENT_ENDPOINTS,
  PAYMENT_QUERY_KEYS,
} from "./types";

const STATUS_TABS: { label: string; value: PaymentAttemptStatus | "" }[] = [
  { label: "All", value: "" },
  ...ATTEMPT_STATUSES.map((status) => ({
    label: ATTEMPT_STATUS_LABELS[status],
    value: status,
  })),
];

const ALL_METHODS = "all";

const PaymentManagement = () => {
  const [status, setStatus] = useState<PaymentAttemptStatus | "">("");
  const [method, setMethod] = useState<string>(ALL_METHODS);
  const [fromInput, setFromInput] = useState("");
  const [toInput, setToInput] = useState("");
  // A typed year arrives one digit at a time; wait for the date to settle.
  const dateFrom = useDebounce(fromInput, 400);
  const dateTo = useDebounce(toInput, 400);
  const isRangeValid = !dateFrom || !dateTo || dateFrom <= dateTo;

  const {
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    totalItems,
    setTotalItems,
  } = usePagination();
  const { search, handleSearchChange, debouncedSearch } =
    useSearchDebounce(300);

  const filters: IPaymentFilters = {
    dateFrom,
    dateTo,
    status,
    cardBrand: method === ALL_METHODS ? "" : method,
    search: debouncedSearch,
  };

  const { data, isLoading, isError, refetch } = useGet<ITransaction[]>(
    PAYMENT_ENDPOINTS.list,
    PAYMENT_QUERY_KEYS.list(dateFrom, dateTo),
    {
      ...(itemsPerPage !== -1 && { page: currentPage, limit: itemsPerPage }),
      sortOrder: "desc",
      ...filters,
    },
    { enabled: isRangeValid }
  );

  useEffect(() => {
    if (data) setTotalItems(data.meta?.totalItems || 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // A new filter starts from the first page.
  useEffect(() => {
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, method, dateFrom, dateTo, debouncedSearch]);

  const isFiltered = Object.values(filters).some(Boolean);
  let emptyMessage = "No payments yet.";
  if (isError) emptyMessage = "The transactions couldn't be loaded.";
  else if (isFiltered) emptyMessage = "No payments match these filters.";

  const statusTabs = (
    <div
      role="tablist"
      aria-label="Filter payments by status"
      className="flex w-full overflow-x-auto rounded-lg bg-light-dark p-1 lg:w-auto"
    >
      {STATUS_TABS.map((tab) => {
        const active = status === tab.value;
        return (
          <button
            key={tab.value || "all"}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setStatus(tab.value)}
            className={cn(
              "shrink-0 cursor-pointer rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200",
              active
                ? "bg-card text-pBlue shadow-sm"
                : "text-secondary-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );

  const methodFilter = (
    <Select value={method} onValueChange={setMethod}>
      <SelectTrigger
        aria-label="Filter by payment method"
        className="h-11 w-full shrink-0 cursor-pointer rounded-lg bg-card data-[size=default]:h-11 sm:w-44"
      >
        <SelectValue>
          {method === ALL_METHODS
            ? "Select Method"
            : PAYMENT_METHOD_LABELS[method]}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_METHODS}>All methods</SelectItem>
        {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-secondary-dark">
          Payments
        </h1>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
          {/* Applies to the totals, the list and the report alike */}
          <div
            role="group"
            aria-label="Payment dates"
            className="flex min-w-0 flex-col divide-y divide-border rounded-lg border border-border bg-card transition-shadow focus-within:border-primary/50 focus-within:ring-[3px] focus-within:ring-primary/15 sm:flex-row sm:divide-x sm:divide-y-0"
          >
            <DateField
              label="From"
              value={fromInput}
              max={toInput}
              onChange={setFromInput}
            />
            <DateField
              label="To"
              value={toInput}
              min={fromInput}
              onChange={setToInput}
            />
            {(fromInput || toInput) && (
              <button
                type="button"
                onClick={() => {
                  setFromInput("");
                  setToInput("");
                }}
                className="h-11 cursor-pointer px-4 text-sm font-medium text-primary hover:bg-light"
              >
                Clear dates
              </button>
            )}
          </div>
          <DownloadReportButton
            filters={filters}
            totalItems={totalItems}
            disabled={!isRangeValid}
          />
          {!isRangeValid && (
            <p
              role="alert"
              className="w-full text-sm text-destructive lg:text-right"
            >
              The From date must be on or before the To date.
            </p>
          )}
        </div>
      </div>

      <PaymentSummary
        dateFrom={dateFrom}
        dateTo={dateTo}
        enabled={isRangeValid}
        detailed
      />

      {isError && (
        <LoadError
          message="Couldn't load the transactions."
          onRetry={() => refetch()}
        />
      )}

      <section aria-labelledby="transactions-heading">
        <h2
          id="transactions-heading"
          className="mb-3 text-lg font-semibold text-secondary-dark"
        >
          Transactions
        </h2>
        <DataTable
          surface="solid"
          columns={GetPaymentColumns()}
          data={Array.isArray(data?.data) ? data.data : []}
          isLoading={isLoading}
          totalItems={totalItems}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          setItemsPerPage={setItemsPerPage}
          searchValue={search}
          onSearchChange={handleSearchChange}
          searchPlaceholder="Order, name or TXN no."
          emptyMessage={emptyMessage}
          toolbarStart={statusTabs}
          rightComponents={methodFilter}
          isShowStatus={false}
        />
      </section>
    </div>
  );
};

const DateField = ({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}) => (
  <label className="flex h-11 min-w-0 items-center gap-3 px-3.5 text-sm">
    <span className="w-9 shrink-0 text-muted-foreground sm:w-auto">
      {label}
    </span>
    <input
      type="date"
      value={value}
      min={min || undefined}
      max={max || undefined}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "min-w-0 flex-1 cursor-pointer bg-transparent text-base outline-none sm:text-sm",
        value ? "font-medium text-foreground" : "text-muted-foreground"
      )}
    />
  </label>
);

export default PaymentManagement;
