"use client";

import { OrderStatus, PaymentStatus } from "@/src/components/cart/types/order";
import { cn } from "@/src/lib/utils";
import { CreditCard, Loader2 } from "lucide-react";
import { canPayOrder } from "./orderDisplay";
import { useStartPayment } from "./useStartPayment";

/** Pays for an order on Trust Bank's page. Shows only while the order can
 *  be paid: not cancelled, and unpaid or after a failed attempt. */
const PayNowButton = ({
  orderId,
  status,
  paymentStatus,
  className,
}: {
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  className?: string;
}) => {
  const { startPayment, isStarting } = useStartPayment();

  if (!canPayOrder({ status, paymentStatus })) return null;

  return (
    <button
      type="button"
      onClick={() => startPayment(orderId)}
      disabled={isStarting}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
    >
      {isStarting ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <CreditCard size={16} />
      )}
      {isStarting
        ? "Opening Trust Bank…"
        : paymentStatus === PaymentStatus.FAILED
          ? "Try paying again"
          : "Pay now"}
    </button>
  );
};

export default PayNowButton;
