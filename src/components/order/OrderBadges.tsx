import { cn } from "@/src/lib/utils";
import { OrderStatus, PaymentStatus } from "@/src/components/cart/types/order";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from "./orderDisplay";

const badgeBase =
  "inline-flex w-fit shrink-0 items-center rounded-full border px-2.5 py-0.5 text-2xs font-semibold whitespace-nowrap";

/** One size for every status, so a table column of them reads as a column. */
export const tableBadge =
  "inline-flex h-8.5 w-24 shrink-0 items-center justify-center rounded-full border text-[13px] font-semibold whitespace-nowrap";

export const OrderStatusBadge = ({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) => (
  <span className={cn(badgeBase, ORDER_STATUS_STYLES[status], className)}>
    {ORDER_STATUS_LABELS[status] ?? status}
  </span>
);

export const PaymentStatusBadge = ({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) => (
  <span className={cn(badgeBase, PAYMENT_STATUS_STYLES[status], className)}>
    {PAYMENT_STATUS_LABELS[status] ?? status}
  </span>
);
