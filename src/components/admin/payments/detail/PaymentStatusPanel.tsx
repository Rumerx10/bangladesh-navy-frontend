import { PaymentAttemptStatus } from "@/src/components/cart/types/order";
import {
  formatMoney,
  shownAttemptStatus,
} from "@/src/components/order/orderDisplay";
import { cn } from "@/src/lib/utils";
import { IconType } from "react-icons";
import {
  PiArrowUUpLeftBold,
  PiProhibitBold,
  PiSealCheckFill,
  PiTimerFill,
  PiXCircleFill,
} from "react-icons/pi";
import VerifyPaymentButton from "../../orders/VerifyPaymentButton";
import { ITransactionDetail } from "../types";
import { explainPayment } from "./explainPayment";

const RESULTS: Record<
  PaymentAttemptStatus,
  { title: string; icon: IconType; panel: string; tile: string; ink: string }
> = {
  SUCCESS: {
    title: "Payment received",
    icon: PiSealCheckFill,
    panel:
      "border-green-200 bg-green-50 dark:border-green-500/30 dark:bg-green-950",
    tile: "bg-green-600 dark:bg-green-700",
    ink: "text-green-800 dark:text-green-300",
  },
  PENDING: {
    title: "Waiting for payment",
    icon: PiTimerFill,
    panel: "border-sky-200 bg-sky-50 dark:border-sky-500/30 dark:bg-sky-950",
    tile: "bg-sky-600 dark:bg-sky-700",
    ink: "text-sky-800 dark:text-sky-300",
  },
  FAILED: {
    title: "Payment failed",
    icon: PiXCircleFill,
    panel: "border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-950",
    tile: "bg-red-600 dark:bg-red-700",
    ink: "text-red-800 dark:text-red-300",
  },
  CANCELLED: {
    title: "Payment cancelled",
    icon: PiProhibitBold,
    panel: "border-border bg-card",
    tile: "bg-slate-500 dark:bg-slate-600",
    ink: "text-foreground",
  },
  REFUNDED: {
    title: "Payment refunded",
    icon: PiArrowUUpLeftBold,
    panel:
      "border-purple-200 bg-purple-50 dark:border-purple-500/30 dark:bg-purple-950",
    tile: "bg-purple-600 dark:bg-purple-700",
    ink: "text-purple-800 dark:text-purple-300",
  },
};

/** The answer an admin opens this page for: did the money arrive, and if not,
 *  why and what now. */
export const PaymentStatusPanel = ({
  payment,
}: {
  payment: ITransactionDetail;
}) => {
  const {
    title,
    icon: Icon,
    panel,
    tile,
    ink,
  } = RESULTS[shownAttemptStatus(payment.status, payment.order.status)];

  return (
    <section
      aria-label="Payment result"
      className={cn(
        "flex flex-col gap-4 rounded-xl border p-4 sm:p-5 lg:flex-row lg:items-center lg:gap-6",
        panel
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center">
        <span
          aria-hidden
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-xl text-white sm:size-14",
            tile
          )}
        >
          <Icon className="size-8 sm:size-9" />
        </span>
        <div className="min-w-0">
          <h2 className={cn("text-lg font-semibold sm:text-xl", ink)}>
            {title}
          </h2>
          <p className="mt-0.5 max-w-[70ch] text-sm leading-relaxed wrap-anywhere text-foreground">
            {explainPayment(payment)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:justify-end">
        <p className={cn("text-2xl font-semibold sm:text-3xl", ink)}>
          <span className="sr-only">Amount: </span>
          {formatMoney(payment.amount, payment.currency)}
        </p>
        <VerifyPaymentButton
          orderId={payment.orderId}
          payment={payment}
          className="h-11 gap-2 rounded-lg border-primary bg-primary px-4 text-sm text-primary-foreground hover:bg-primary/90 [&>svg]:size-4.5"
        />
      </div>
    </section>
  );
};
