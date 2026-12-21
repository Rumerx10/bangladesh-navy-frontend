"use client";

import { paymentMethodLabel } from "@/src/components/admin/payments/paymentDisplay";
import {
  IOrder,
  IOrderTracking,
  ORDER_QUERY_KEYS,
  OrderStatus,
  PaymentResultStatus,
  PaymentStatus,
} from "@/src/components/cart/types/order";
import { useAccountStatus } from "@/src/components/layout/rootLayout/Header/useAccountStatus";
import {
  formatMoney,
  formatOrderDate,
} from "@/src/components/order/orderDisplay";
import { OrderStatusTiles } from "@/src/components/order/OrderStatusTiles";
import PayNowButton from "@/src/components/order/PayNowButton";
import { usePlacedOrder } from "@/src/components/order/placedOrder";
import {
  RECEIPT_BAND,
  RECEIPT_BODY,
  RECEIPT_DETAILS,
  RECEIPT_TITLE,
  ReceiptCard,
  ReceiptRow,
} from "@/src/components/order/ReceiptCard";
import { Ghost, GhostLine } from "@/src/components/shared/Ghost";
import { Skeleton } from "@/src/components/ui/skeleton";
import { useGet } from "@/src/hooks/useGet";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { cn } from "@/src/lib/utils";
import Cookies from "js-cookie";
import { Package, PackageSearch, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ReactNode, useSyncExternalStore } from "react";
import { IconType } from "react-icons";
import {
  PiArrowUUpLeftBold,
  PiProhibitBold,
  PiReceiptXFill,
  PiSealCheckFill,
  PiTimerFill,
  PiWarningCircleFill,
  PiXCircleFill,
} from "react-icons/pi";

type ResultView = "paid" | "pending" | "cancelled" | "failed" | "refunded";

const REPORTED_STATUSES: PaymentResultStatus[] = [
  "success",
  "failed",
  "cancelled",
  "pending",
];

interface ITone {
  band: string;
  tile: string;
  ink: string;
}

const NEUTRAL: ITone = {
  band: "bg-light",
  tile: "bg-slate-500 dark:bg-slate-600",
  ink: "text-foreground",
};

const VIEWS: Record<
  ResultView,
  { icon: IconType; tone: ITone; title: string; body: string }
> = {
  paid: {
    icon: PiSealCheckFill,
    tone: {
      band: "bg-green-50 dark:bg-green-950",
      tile: "bg-green-600 dark:bg-green-700",
      ink: "text-green-800 dark:text-green-300",
    },
    title: "Payment received",
    body: "Trust Bank confirmed your payment. We'll process the order and update its status as it moves along.",
  },
  pending: {
    icon: PiTimerFill,
    tone: {
      band: "bg-sky-50 dark:bg-sky-950",
      tile: "bg-sky-600 dark:bg-sky-700",
      ink: "text-sky-800 dark:text-sky-300",
    },
    title: "Payment not confirmed yet",
    body: "We couldn't confirm this payment with Trust Bank yet. Our team will check it with the bank, so please don't pay again for now. If your account was charged, keep the reference below.",
  },
  cancelled: {
    icon: PiProhibitBold,
    tone: NEUTRAL,
    title: "Payment cancelled",
    body: "The payment was cancelled on Trust Bank's page. Your order is saved and still unpaid; you can pay for it whenever you're ready.",
  },
  failed: {
    icon: PiXCircleFill,
    tone: {
      band: "bg-red-50 dark:bg-red-950",
      tile: "bg-red-600 dark:bg-red-700",
      ink: "text-red-800 dark:text-red-300",
    },
    title: "Payment failed",
    body: "Trust Bank didn't complete the payment, so the order is still unpaid. If your account was charged, contact us with the reference below.",
  },
  refunded: {
    icon: PiArrowUUpLeftBold,
    tone: {
      band: "bg-purple-50 dark:bg-purple-950",
      tile: "bg-purple-600 dark:bg-purple-700",
      ink: "text-purple-800 dark:text-purple-300",
    },
    title: "Payment refunded",
    body: "The payment for this order was refunded.",
  },
};

/** The page can be opened again long after paying, so the wording follows how
 *  far the order has come. */
const PAID_BODIES: Partial<Record<OrderStatus, string>> = {
  [OrderStatus.SHIPPED]:
    "Trust Bank confirmed your payment. The order is on its way.",
  [OrderStatus.DELIVERED]:
    "Trust Bank confirmed your payment. The order has been delivered.",
  [OrderStatus.CANCELLED]:
    "Trust Bank confirmed your payment, but this order was cancelled. Please contact us with the reference below.",
};

const resultBody = (view: ResultView, status: OrderStatus) => {
  if (view === "paid") return PAID_BODIES[status] ?? VIEWS.paid.body;
  if (status === OrderStatus.CANCELLED && view !== "refunded") {
    return "This order was cancelled, so it can no longer be paid.";
  }
  return VIEWS[view].body;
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

/** The view the bank's answer points to, for the skeleton: the order that
 *  settles it hasn't loaded yet. */
const expectedView = (reported: PaymentResultStatus | null): ResultView =>
  !reported ? "failed" : reported === "success" ? "paid" : reported;

// Only shapes the skeleton, so it is read once. Null while hydrating: the
// skeleton then keeps the size it had in the page's HTML.
const subscribe = () => () => {};
const readSession = (): boolean | null => !!Cookies.get("accessToken");

const lookupError = (statusCode?: number) => {
  if (statusCode === 404) return "We couldn't find this order.";
  if (statusCode === 429) {
    return "Too many lookups for now. Please wait a few minutes and try again.";
  }
  return "We couldn't load the order right now. Please try again.";
};

const buttonClass =
  "flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold no-underline transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
const primaryClass = cn(
  buttonClass,
  "bg-primary text-primary-foreground hover:bg-primary/90"
);
const secondaryClass = cn(
  buttonClass,
  "border border-border bg-card text-foreground hover:bg-light"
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
  const hasSession = useSyncExternalStore(subscribe, readSession, () => null);
  const isAccountLoading = useAppSelector((state) => state.auth.loading);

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

  // The public lookup leaves out the amount. The account that placed the
  // order can fetch it; a guest has it from checkout, in the same tab. Without
  // either, the page does without it.
  const orderId = tracking?.orderId ?? "";
  const { data: orderData, isLoading: isOrderLoading } = useGet<IOrder>(
    `/order/${orderId}`,
    ORDER_QUERY_KEYS.detail(orderId),
    undefined,
    { enabled: !!orderId && isSignedIn }
  );
  const placed = usePlacedOrder(orderNumber);
  const order = orderData?.data ?? placed;
  // Until the account's copy of the order arrives, its details hold their
  // place, so the card doesn't grow under the reader.
  const isDetailPending = isAccountLoading || (isSignedIn && isOrderLoading);
  const amount = order ? (
    formatMoney(order.totalAmount, order.currency)
  ) : isDetailPending ? (
    <Ghost>{SAMPLE.amount}</Ghost>
  ) : null;
  const payment = orderData?.data?.payments.find(
    (attempt) => attempt.tranId === tranId
  );
  const method = payment ? (
    paymentMethodLabel(payment)
  ) : isDetailPending ? (
    <Ghost>{SAMPLE.method}</Ghost>
  ) : null;

  const trackHref = orderNumber
    ? `/track-order?number=${encodeURIComponent(orderNumber)}`
    : "/track-order";

  if (!orderNumber) {
    return (
      <ResultCard
        icon={PiReceiptXFill}
        tone={NEUTRAL}
        title="Payment details missing"
        body="This link doesn't say which order the payment was for. Find the order in My Orders, or track it with your order number or mobile number."
      >
        <Actions>
          {isSignedIn && (
            <Link href="/account/orders" className={primaryClass}>
              <Package size={18} />
              My orders
            </Link>
          )}
          <Link
            href="/track-order"
            className={isSignedIn ? secondaryClass : primaryClass}
          >
            <PackageSearch size={18} />
            Track order
          </Link>
        </Actions>
      </ResultCard>
    );
  }

  if (isLoading) {
    return (
      <PaymentResultSkeleton
        view={expectedView(reported)}
        tranId={tranId}
        hasAmount={hasSession !== false || !!placed}
        hasMethod={hasSession === true}
      />
    );
  }

  if (!tracking) {
    return (
      <ResultCard
        icon={PiWarningCircleFill}
        tone={NEUTRAL}
        title="Couldn't check the payment"
        body={
          error ? lookupError(error.statusCode) : "We couldn't find this order."
        }
      >
        <dl className="divide-y divide-border">
          <ReceiptRow label="Order number">{orderNumber}</ReceiptRow>
          {tranId && (
            <ReceiptRow label="Payment reference">{tranId}</ReceiptRow>
          )}
        </dl>
        <Actions>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className={primaryClass}
          >
            <RefreshCw size={18} className={cn(isFetching && "animate-spin")} />
            Try again
          </button>
          <Link href={trackHref} className={secondaryClass}>
            <PackageSearch size={18} />
            Track order
          </Link>
        </Actions>
      </ResultCard>
    );
  }

  const view = resultView(tracking, reported);
  const { icon, tone, title } = VIEWS[view];
  const canPay =
    (view === "failed" || view === "cancelled") &&
    tracking.status !== OrderStatus.CANCELLED;
  // Paying or checking again comes first when there is something to do.
  const hasNextStep = canPay || view === "pending";

  return (
    <ResultCard
      icon={icon}
      tone={tone}
      title={title}
      amount={view === "paid" ? amount : null}
      body={resultBody(view, tracking.status)}
    >
      <dl className="divide-y divide-border">
        <ReceiptRow label="Order number">{orderNumber}</ReceiptRow>
        {tranId && <ReceiptRow label="Payment reference">{tranId}</ReceiptRow>}
        {view !== "paid" && amount && (
          <ReceiptRow label="Order total">{amount}</ReceiptRow>
        )}
        {tracking.paidAt && (
          <ReceiptRow label="Paid on">
            {formatOrderDate(tracking.paidAt, true)}
          </ReceiptRow>
        )}
        {view === "paid" && method && (
          <ReceiptRow label="Paid with">{method}</ReceiptRow>
        )}
      </dl>

      <div className="@container">
        <OrderStatusTiles order={tracking} />
      </div>

      <div className="space-y-3">
        {canPay && (
          <PayNowButton
            orderId={tracking.orderId}
            status={tracking.status}
            paymentStatus={tracking.paymentStatus}
            className="min-h-12 w-full"
          />
        )}
        {view === "pending" && (
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className={cn(primaryClass, "w-full")}
          >
            <RefreshCw size={18} className={cn(isFetching && "animate-spin")} />
            Check again
          </button>
        )}
        <Actions>
          <Link
            href={isSignedIn ? `/orders/${tracking.orderId}` : trackHref}
            className={hasNextStep ? secondaryClass : primaryClass}
          >
            {isSignedIn ? <Package size={18} /> : <PackageSearch size={18} />}
            {isSignedIn ? "View order" : "Track order"}
          </Link>
          <Link href="/products" className={secondaryClass}>
            Continue shopping
          </Link>
        </Actions>
      </div>
    </ResultCard>
  );
};

const AMOUNT = "mt-1 text-4xl font-bold";

/** The result on a band of its own colour, with the details and what to do
 *  next below it. */
const ResultCard = ({
  icon: Icon,
  tone,
  title,
  amount,
  body,
  children,
}: {
  icon: IconType;
  tone: ITone;
  title: string;
  amount?: ReactNode;
  body: string;
  children: ReactNode;
}) => (
  <ReceiptCard>
    <div className={cn(RECEIPT_BAND, tone.band)}>
      <span
        aria-hidden
        className={cn(
          "grid size-16 place-items-center rounded-2xl text-white",
          tone.tile
        )}
      >
        <Icon className="size-10" />
      </span>
      <h1 className={cn(RECEIPT_TITLE, tone.ink)}>{title}</h1>
      {amount && (
        <p className={cn(AMOUNT, tone.ink)}>
          <span className="sr-only">Amount: </span>
          {amount}
        </p>
      )}
      <p className={cn(RECEIPT_BODY, "text-foreground")}>{body}</p>
    </div>
    <div className={RECEIPT_DETAILS}>{children}</div>
  </ReceiptCard>
);

const Actions = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col gap-3 sm:flex-row">{children}</div>
);

/** Stand-ins about as long as the real thing. */
const SAMPLE = {
  orderNumber: "OR-1000",
  tranId: "TXN-20260101-XXXXXXXX",
  amount: "৳1,500.50",
  date: "20 Dec 2026, 12:00 pm",
  method: "Trust Money",
};

/** The card while the payment is checked, as tall as the result it expects. */
export const PaymentResultSkeleton = ({
  view = "paid",
  tranId = SAMPLE.tranId,
  hasAmount = true,
  hasMethod = false,
}: {
  view?: ResultView;
  tranId?: string;
  hasAmount?: boolean;
  hasMethod?: boolean;
}) => {
  const isPaid = view === "paid";
  const hasTopButton = !isPaid && view !== "refunded";

  return (
    <ReceiptCard>
      <p role="status" className="sr-only">
        Checking your payment…
      </p>
      <div aria-hidden>
        <div className={cn(RECEIPT_BAND, NEUTRAL.band)}>
          <Skeleton className="size-16 rounded-2xl" />
          <p className={RECEIPT_TITLE}>
            <GhostLine>{VIEWS[view].title}</GhostLine>
          </p>
          {isPaid && hasAmount && (
            <p className={AMOUNT}>
              <GhostLine>{SAMPLE.amount}</GhostLine>
            </p>
          )}
          <p className={RECEIPT_BODY}>
            <Ghost>{VIEWS[view].body}</Ghost>
          </p>
        </div>
        <div className={RECEIPT_DETAILS}>
          <dl className="divide-y divide-border">
            <GhostRow label="Order number">{SAMPLE.orderNumber}</GhostRow>
            {tranId && <GhostRow label="Payment reference">{tranId}</GhostRow>}
            {!isPaid && hasAmount && (
              <GhostRow label="Order total">{SAMPLE.amount}</GhostRow>
            )}
            {isPaid && <GhostRow label="Paid on">{SAMPLE.date}</GhostRow>}
            {isPaid && hasMethod && (
              <GhostRow label="Paid with">{SAMPLE.method}</GhostRow>
            )}
          </dl>
          <div className="@container">
            {/* 62px: the height of an order status tile */}
            <div className="grid grid-cols-2 gap-2 @sm:gap-3">
              <Skeleton className="h-15.5 rounded-lg" />
              <Skeleton className="h-15.5 rounded-lg" />
            </div>
          </div>
          <div className="space-y-3">
            {hasTopButton && <Skeleton className="h-12 rounded-lg" />}
            <Actions>
              <Skeleton className="h-12 rounded-lg sm:flex-1" />
              <Skeleton className="h-12 rounded-lg sm:flex-1" />
            </Actions>
          </div>
        </div>
      </div>
    </ReceiptCard>
  );
};

const GhostRow = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <ReceiptRow label={<Ghost>{label}</Ghost>}>
    <Ghost>{children}</Ghost>
  </ReceiptRow>
);

export default PaymentResultClient;
