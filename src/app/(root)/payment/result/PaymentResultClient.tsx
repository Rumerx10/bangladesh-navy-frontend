"use client";

import {
  IOrderTracking,
  ORDER_QUERY_KEYS,
  OrderStatus,
  PaymentResultStatus,
  PaymentStatus,
} from "@/src/components/cart/types/order";
import { useAccountStatus } from "@/src/components/layout/rootLayout/Header/useAccountStatus";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/src/components/order/OrderBadges";
import { formatOrderDate } from "@/src/components/order/orderDisplay";
import PayNowButton from "@/src/components/order/PayNowButton";
import { useGet } from "@/src/hooks/useGet";
import { cn } from "@/src/lib/utils";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  LucideIcon,
  Package,
  PackageSearch,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ReactNode } from "react";

type ResultView = "paid" | "pending" | "cancelled" | "failed" | "refunded";

const REPORTED_STATUSES: PaymentResultStatus[] = [
  "success",
  "failed",
  "cancelled",
  "pending",
];

const VIEWS: Record<
  ResultView,
  { icon: LucideIcon; tone: string; title: string; body: string }
> = {
  paid: {
    icon: CheckCircle2,
    tone: "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
    title: "Payment received",
    body: "Trust Bank confirmed your payment. We'll process the order and update its status as it moves along.",
  },
  pending: {
    icon: Clock,
    tone: "bg-yellow-50 text-yellow-600 dark:bg-yellow-500/10 dark:text-yellow-400",
    title: "Payment not confirmed yet",
    body: "We couldn't confirm this payment with Trust Bank yet. Our team will check it with the bank, so please don't pay again for now. If your account was charged, keep the reference below.",
  },
  cancelled: {
    icon: XCircle,
    tone: "bg-light-dark text-secondary-foreground",
    title: "Payment cancelled",
    body: "The payment was cancelled on Trust Bank's page. Your order is saved and still unpaid; you can pay for it whenever you're ready.",
  },
  failed: {
    icon: AlertTriangle,
    tone: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    title: "Payment failed",
    body: "Trust Bank didn't complete the payment, so the order is still unpaid. If your account was charged, contact us with the reference below.",
  },
  refunded: {
    icon: RotateCcw,
    tone: "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
    title: "Payment refunded",
    body: "The payment for this order was refunded.",
  },
};

/** Which view to show. Anyone can type the URL, so whether the order is
 *  paid comes from the API; the reported status only picks the wording for
 *  an order that isn't. */
const resultView = (
  tracking: IOrderTracking,
  reported: PaymentResultStatus | null
): ResultView => {
  if (tracking.paymentStatus === PaymentStatus.PAID) return "paid";
  if (tracking.paymentStatus === PaymentStatus.REFUNDED) return "refunded";
  if (reported === "cancelled") return "cancelled";
  // The bank couldn't be reached (an admin will check), or it reported a
  // payment the order doesn't show yet.
  if (reported === "pending" || reported === "success") return "pending";
  return "failed";
};

const lookupError = (statusCode?: number) => {
  if (statusCode === 404) return "We couldn't find this order.";
  if (statusCode === 429) {
    return "Too many lookups for now. Please wait a few minutes and try again.";
  }
  return "We couldn't load the order right now. Please try again.";
};

const secondaryLinkClass =
  "flex flex-1 items-center justify-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-light";

const StatusIcon = ({
  icon: Icon,
  tone,
}: {
  icon: LucideIcon;
  tone: string;
}) => (
  <div className={cn("grid size-20 place-items-center rounded-full", tone)}>
    <Icon size={40} />
  </div>
);

const PaymentResultClient = () => {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("orderNumber")?.trim() ?? "";
  const tranId = searchParams.get("tranId")?.trim() ?? "";
  const reportedParam = searchParams.get("status") as PaymentResultStatus;
  const reported = REPORTED_STATUSES.includes(reportedParam)
    ? reportedParam
    : null;
  const isSignedIn = useAccountStatus() === "signed-in";

  const { data, isLoading, isFetching, error, refetch } = useGet<
    IOrderTracking[]
  >(
    "/order/track",
    ORDER_QUERY_KEYS.track,
    { orderNumber },
    { enabled: !!orderNumber }
  );
  const tracking = Array.isArray(data?.data)
    ? data.data.find((order) => order.orderNumber === orderNumber)
    : undefined;

  const trackHref = orderNumber
    ? `/track-order?number=${encodeURIComponent(orderNumber)}`
    : "/track-order";

  if (!orderNumber) {
    return (
      <Shell>
        <StatusIcon icon={PackageSearch} tone={VIEWS.cancelled.tone} />
        <Heading
          title="Payment details missing"
          body="This link doesn't say which order the payment was for. Find the order in My Orders, or track it with your order number or mobile number."
        />
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          {isSignedIn && (
            <Link href="/account/orders" className={secondaryLinkClass}>
              <Package size={16} />
              My orders
            </Link>
          )}
          <Link href="/track-order" className={secondaryLinkClass}>
            <PackageSearch size={16} />
            Track order
          </Link>
        </div>
      </Shell>
    );
  }

  if (isLoading) {
    return (
      <Shell>
        <div role="status" className="flex flex-col items-center gap-4 py-8">
          <Loader2 size={36} className="animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Checking the payment for order {orderNumber}…
          </p>
        </div>
      </Shell>
    );
  }

  if (!tracking) {
    return (
      <Shell>
        <StatusIcon icon={AlertTriangle} tone={VIEWS.pending.tone} />
        <Heading
          title="Couldn't check the payment"
          body={
            error
              ? lookupError(error.statusCode)
              : "We couldn't find this order."
          }
        />
        <ReferenceCard orderNumber={orderNumber} tranId={tranId} />
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <RefreshCw size={16} className={cn(isFetching && "animate-spin")} />
            Try again
          </button>
          <Link href={trackHref} className={secondaryLinkClass}>
            <PackageSearch size={16} />
            Track order
          </Link>
        </div>
      </Shell>
    );
  }

  const view = resultView(tracking, reported);
  const { icon, tone, title, body } = VIEWS[view];

  return (
    <Shell>
      <StatusIcon icon={icon} tone={tone} />
      <Heading
        title={title}
        body={
          tracking.status === OrderStatus.CANCELLED && view !== "paid"
            ? "This order was cancelled, so it can no longer be paid."
            : body
        }
      />

      <ReferenceCard orderNumber={orderNumber} tranId={tranId}>
        <div>
          <dt className="text-xs text-muted-foreground">Status</dt>
          <dd className="mt-0.5 flex flex-wrap gap-1.5">
            <OrderStatusBadge status={tracking.status} />
            <PaymentStatusBadge status={tracking.paymentStatus} />
          </dd>
        </div>
        {tracking.paidAt && (
          <div>
            <dt className="text-xs text-muted-foreground">Paid</dt>
            <dd className="font-medium text-foreground">
              {formatOrderDate(tracking.paidAt, true)}
            </dd>
          </div>
        )}
      </ReferenceCard>

      {(view === "failed" || view === "cancelled") && (
        <PayNowButton
          orderId={tracking.orderId}
          status={tracking.status}
          paymentStatus={tracking.paymentStatus}
          className="w-full py-3"
        />
      )}

      <div className="flex w-full flex-col gap-3 sm:flex-row">
        {view === "pending" && (
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className={cn(
              secondaryLinkClass,
              "cursor-pointer disabled:opacity-60"
            )}
          >
            <RefreshCw size={16} className={cn(isFetching && "animate-spin")} />
            Check again
          </button>
        )}
        {isSignedIn ? (
          <Link
            href={`/orders/${tracking.orderId}`}
            className={secondaryLinkClass}
          >
            <Package size={16} />
            View order
          </Link>
        ) : (
          <Link href={trackHref} className={secondaryLinkClass}>
            <PackageSearch size={16} />
            Track order
          </Link>
        )}
        <Link href="/products" className={secondaryLinkClass}>
          Continue shopping
        </Link>
      </div>
    </Shell>
  );
};

const Shell = ({ children }: { children: ReactNode }) => (
  <div className="container px-4">
    <div className="below-site-header mx-auto flex max-w-lg flex-col items-center gap-5 pb-16 text-center lg:pb-24">
      {children}
    </div>
  </div>
);

const Heading = ({ title, body }: { title: string; body: string }) => (
  <div className="space-y-2">
    <h1 className="text-heading font-bold text-foreground">{title}</h1>
    <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
  </div>
);

const ReferenceCard = ({
  orderNumber,
  tranId,
  children,
}: {
  orderNumber: string;
  tranId: string;
  children?: ReactNode;
}) => (
  <dl className="grid w-full grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-border bg-card p-5 text-left text-sm">
    <div className={cn(!tranId && "col-span-2")}>
      <dt className="text-xs text-muted-foreground">Order number</dt>
      <dd className="font-semibold text-foreground select-all">
        {orderNumber}
      </dd>
    </div>
    {tranId && (
      <div>
        <dt className="text-xs text-muted-foreground">Payment reference</dt>
        <dd className="font-medium break-all text-foreground select-all">
          {tranId}
        </dd>
      </div>
    )}
    {children}
  </dl>
);

export default PaymentResultClient;
