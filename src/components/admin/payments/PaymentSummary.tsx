"use client";

import { formatMoney } from "@/src/components/order/orderDisplay";
import { Skeleton } from "@/src/components/ui/skeleton";
import { useGet } from "@/src/hooks/useGet";
import { cn } from "@/src/lib/utils";
import {
  ClipboardList,
  HandCoins,
  LucideIcon,
  PackageX,
  Undo2,
  Wallet,
} from "lucide-react";
import { ReactNode } from "react";
import { LoadError } from "@/src/components/shared/LoadError";
import { ATTEMPT_STATUSES, AttemptStatusBadge } from "./paymentDisplay";
import {
  ORDER_PART_LABELS,
  OrderPart,
  attemptTotal,
  methodTotals,
} from "./paymentTotals";
import {
  IPaymentBucket,
  IPaymentSummary,
  PAYMENT_ENDPOINTS,
  PAYMENT_QUERY_KEYS,
} from "./types";

/** Where the ordered money stands: every order is in exactly one part. */
const PARTS: {
  key: OrderPart;
  icon: LucideIcon;
  tile: string;
  bar: string;
}[] = [
  {
    key: "paid",
    icon: Wallet,
    tile: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
    bar: "bg-green-600 dark:bg-green-400",
  },
  {
    key: "unpaid",
    icon: HandCoins,
    tile: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    bar: "bg-sky-600 dark:bg-sky-400",
  },
  {
    key: "refunded",
    icon: Undo2,
    tile: "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
    bar: "bg-purple-600 dark:bg-purple-400",
  },
  {
    key: "cancelled",
    icon: PackageX,
    tile: "bg-light-dark text-secondary-foreground",
    bar: "bg-slate-500 dark:bg-slate-400",
  },
];

const countLabel = (count: number, noun: string) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? noun : `${noun}s`}`;

const percentLabel = (share: number) => {
  if (share > 0 && share < 0.01) return "<1%";
  return `${Math.round(share * 100)}%`;
};

/** Sales totals; with `detailed`, also how the money came in and how payment
 *  attempts ended. No dates means all time. */
const PaymentSummary = ({
  dateFrom = "",
  dateTo = "",
  enabled = true,
  detailed = false,
}: {
  dateFrom?: string;
  dateTo?: string;
  enabled?: boolean;
  detailed?: boolean;
}) => {
  const { data, isError, refetch } = useGet<IPaymentSummary>(
    PAYMENT_ENDPOINTS.summary,
    PAYMENT_QUERY_KEYS.summary(dateFrom, dateTo),
    { dateFrom, dateTo },
    { enabled }
  );
  const summary = data?.data;

  if (isError) {
    return (
      <LoadError
        message="Couldn't load the payment totals."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-5">
      <TotalCards summary={summary} />
      {detailed && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {summary ? (
            <>
              <MethodTable summary={summary} />
              <AttemptTable summary={summary} />
            </>
          ) : (
            <>
              <Skeleton className="h-89 rounded-xl" />
              <Skeleton className="h-89 rounded-xl" />
            </>
          )}
        </div>
      )}
    </div>
  );
};

/** Everything ordered, then a card for each part it divides into. */
const TotalCards = ({ summary }: { summary?: IPaymentSummary }) => {
  const orders = summary?.orders;
  const currency = summary?.currency;

  return (
    <dl
      aria-label="Order totals"
      aria-busy={!orders}
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5"
    >
      <div className="col-span-2 flex flex-col rounded-xl border border-transparent bg-nav-strip p-4 text-nav-ink xl:col-span-1 2xl:p-5">
        <CardLabel
          icon={ClipboardList}
          tile="bg-nav-wash-strong text-nav-ink"
          label="Total ordered"
          className="text-nav-ink-muted"
        />
        <CardFigures
          amount={orders && formatMoney(orders.total.amount, currency)}
          count={orders?.total.count}
          className="text-nav-ink-muted"
          skeletonClassName="bg-nav-wash-strong"
        />
      </div>

      {PARTS.map(({ key, icon, tile, bar }) => {
        const share =
          orders && orders.total.amount > 0
            ? orders[key].amount / orders.total.amount
            : 0;
        return (
          <div
            key={key}
            className="flex min-w-0 flex-col rounded-xl border border-border bg-card p-4 2xl:p-5"
          >
            <CardLabel
              icon={icon}
              tile={tile}
              label={ORDER_PART_LABELS[key]}
              className="text-secondary-foreground"
            />
            <CardFigures
              amount={orders && formatMoney(orders[key].amount, currency)}
              count={orders?.[key].count}
              share={share}
              className="text-muted-foreground"
              skeletonClassName="bg-light-dark"
            />
            <dd
              aria-hidden
              className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-light-dark"
            >
              <div
                className={cn(
                  "h-full rounded-full",
                  bar,
                  share > 0 && "min-w-1.5"
                )}
                style={{ width: `${share * 100}%` }}
              />
            </dd>
          </div>
        );
      })}
    </dl>
  );
};

const CardLabel = ({
  icon: Icon,
  tile,
  label,
  className,
}: {
  icon: LucideIcon;
  tile: string;
  label: string;
  className: string;
}) => (
  <dt
    className={cn(
      "flex items-center gap-2.5 text-sm leading-tight font-medium",
      className
    )}
  >
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg 2xl:size-10",
        tile
      )}
    >
      <Icon className="size-4.5 2xl:size-5" />
    </span>
    {label}
  </dt>
);

const CardFigures = ({
  amount,
  count,
  share,
  className,
  skeletonClassName,
}: {
  amount?: string;
  count?: number;
  /** Part of the total, shown as a percentage when given. */
  share?: number;
  className: string;
  skeletonClassName: string;
}) =>
  amount === undefined || count === undefined ? (
    <dd>
      <div
        className={cn("mt-4 h-6 w-28 animate-pulse rounded", skeletonClassName)}
      />
      <div
        className={cn(
          "mt-2.5 h-4 w-16 animate-pulse rounded",
          skeletonClassName
        )}
      />
    </dd>
  ) : (
    <>
      <dd className="mt-3 text-lg leading-snug font-semibold tracking-tight break-words min-[1400px]:text-xl 2xl:text-2xl">
        {amount}
      </dd>
      <dd
        className={cn(
          "mt-1 flex items-baseline justify-between gap-2 text-[13px]",
          className
        )}
      >
        <span>{countLabel(count, "order")}</span>
        {share !== undefined && (
          <span className="tabular-nums">{percentLabel(share)}</span>
        )}
      </dd>
    </>
  );

/* ─────────────────────── Breakdowns ─────────────────────── */

interface BreakdownRow extends IPaymentBucket {
  key: string;
  label: ReactNode;
  share: number;
}

/** Name, bar, count and amount on one line, so the figures stay beside what
 *  they belong to however wide the panel gets. */
const BreakdownTable = ({
  title,
  nameHeader,
  countHeader,
  rows,
  currency,
  total,
}: {
  title: string;
  nameHeader: string;
  countHeader: string;
  rows: BreakdownRow[];
  currency: string;
  total: IPaymentBucket;
}) => (
  <section className="rounded-xl border border-border bg-card px-5 pt-4 pb-2">
    <h2 className="text-base font-semibold text-secondary-dark">{title}</h2>
    <table className="mt-2 w-full text-sm sm:table-fixed">
      <thead>
        <tr className="h-9 text-left text-[13px] text-muted-foreground">
          <th className="font-normal sm:w-[32%]">{nameHeader}</th>
          <th className="hidden pr-2 font-normal sm:table-cell">Share</th>
          <th className="text-right font-normal sm:w-[16%]">{countHeader}</th>
          <th className="pl-4 text-right font-normal sm:w-[26%]">Amount</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, label, count, amount, share }) => (
          <tr
            key={key}
            className={cn(
              "h-11 border-t border-border",
              count === 0 ? "text-muted-foreground" : "text-foreground"
            )}
          >
            <td className="py-1">{label}</td>
            <td className="hidden pr-2 sm:table-cell">
              <div className="flex items-center gap-2">
                <div
                  aria-hidden
                  className="h-2 flex-1 overflow-hidden rounded-r-sm bg-light-dark"
                >
                  <div
                    className={cn(
                      "h-full rounded-r-sm bg-primary",
                      share > 0 && "min-w-1"
                    )}
                    style={{ width: `${share * 100}%` }}
                  />
                </div>
                <span className="w-8 text-right text-[13px] tabular-nums">
                  {percentLabel(share)}
                </span>
              </div>
            </td>
            <td className="text-right tabular-nums">
              {count.toLocaleString("en-US")}
            </td>
            <td
              className={cn(
                "pl-4 text-right whitespace-nowrap tabular-nums",
                count > 0 && "font-semibold"
              )}
            >
              {formatMoney(amount, currency)}
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="h-11 border-t border-border font-semibold text-secondary-dark">
          <th scope="row" className="text-left">
            Total
          </th>
          <td className="hidden sm:table-cell" />
          <td className="text-right tabular-nums">
            {total.count.toLocaleString("en-US")}
          </td>
          <td className="pl-4 text-right whitespace-nowrap tabular-nums">
            {formatMoney(total.amount, currency)}
          </td>
        </tr>
      </tfoot>
    </table>
  </section>
);

/** How the money that came in was paid. */
const MethodTable = ({ summary }: { summary: IPaymentSummary }) => {
  const { received } = summary.transactions;

  return (
    <BreakdownTable
      title="How customers paid"
      nameHeader="Method"
      countHeader="Payments"
      currency={summary.currency}
      total={received}
      rows={methodTotals(summary).map((method) => ({
        ...method,
        key: method.cardBrand,
        share: received.amount > 0 ? method.amount / received.amount : 0,
      }))}
    />
  );
};

/** How attempts ended. One order can take several, so this counts tries, not
 *  orders, and its share is of tries. */
const AttemptTable = ({ summary }: { summary: IPaymentSummary }) => {
  const { byStatus } = summary.transactions;
  const total = attemptTotal(summary);

  return (
    <BreakdownTable
      title="How payment attempts ended"
      nameHeader="Result"
      countHeader="Attempts"
      currency={summary.currency}
      total={total}
      rows={ATTEMPT_STATUSES.map((status) => ({
        key: status,
        label: <AttemptStatusBadge status={status} />,
        ...byStatus[status],
        share: total.count > 0 ? byStatus[status].count / total.count : 0,
      }))}
    />
  );
};

export default PaymentSummary;
