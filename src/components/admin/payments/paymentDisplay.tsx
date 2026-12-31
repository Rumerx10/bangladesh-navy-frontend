import { PaymentAttemptStatus } from "@/src/components/cart/types/order";
import { tableBadge } from "@/src/components/order/OrderBadges";
import { cn } from "@/src/lib/utils";

export const ATTEMPT_STATUSES: PaymentAttemptStatus[] = [
  "SUCCESS",
  "PENDING",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
];

export const ATTEMPT_STATUS_LABELS: Record<PaymentAttemptStatus, string> = {
  SUCCESS: "Paid",
  PENDING: "Pending",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

const ATTEMPT_STATUS_STYLES: Record<PaymentAttemptStatus, string> = {
  SUCCESS:
    "bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-300 dark:border-green-500/30",
  PENDING:
    "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/30",
  FAILED:
    "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/30",
  CANCELLED: "bg-light-dark text-secondary-foreground border-light-silver",
  REFUNDED:
    "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30",
};

export const AttemptStatusBadge = ({
  status,
}: {
  status: PaymentAttemptStatus;
}) => (
  <span className={cn(tableBadge, ATTEMPT_STATUS_STYLES[status])}>
    {ATTEMPT_STATUS_LABELS[status] ?? status}
  </span>
);

/** Trust Bank's payment types, as the `cardBrand` filter takes them. */
export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  ITCL: "TBL / Q-Cash card",
  VM: "Visa / Mastercard",
  MB: "Mobile banking",
  TM: "Trust Money",
};

/** How it was paid; null until the bank has said. The bank names the exact
 *  card after its code ("ITCL-TBL Debit Card"); the code alone only says
 *  which group it belongs to, so that is the fallback. */
export const paymentMethodLabel = (payment: {
  cardBrand: string | null;
  cardType: string | null;
}) => {
  const { cardBrand, cardType } = payment;
  const name = cardType?.replace(/^(ITCL|VM|MB|TM)(\s*-\s*|$)/i, "").trim();
  return (
    name ||
    (cardBrand && PAYMENT_METHOD_LABELS[cardBrand]) ||
    cardType ||
    cardBrand
  );
};
