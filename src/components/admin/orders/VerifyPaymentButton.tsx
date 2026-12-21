"use client";

import {
  ITransactionDetail,
  PAYMENT_ENDPOINTS,
  PAYMENT_QUERY_KEYS,
} from "@/src/components/admin/payments/types";
import {
  IOrderPayment,
  ORDER_QUERY_KEYS,
  PaymentAttemptStatus,
} from "@/src/components/cart/types/order";
import { IGenericErrorResponse } from "@/src/components/shared/types/common";
import { usePost } from "@/src/hooks/usePost";
import { cn } from "@/src/lib/utils";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";

/** Attempts whose outcome the bank may still change: the callback never
 *  arrived, or it failed a check on our side. */
const VERIFIABLE: PaymentAttemptStatus[] = ["PENDING", "FAILED"];

const verifyErrorMessage = (error: IGenericErrorResponse) => {
  if (error.statusCode === 404) return "This payment no longer exists.";
  if (error.statusCode === 502) {
    return "Trust Bank could not be reached. Please try again later.";
  }
  return typeof error.message === "string" && error.message.trim()
    ? error.message
    : "Couldn't check the payment. Please try again.";
};

/** Asks Trust Bank again about one payment attempt and refreshes the order
 *  with whatever the bank says. */
const VerifyPaymentButton = ({
  orderId,
  payment,
  className,
}: {
  className?: string;
  orderId: string;
  payment: Pick<IOrderPayment, "id" | "status"> & {
    /** Null when the attempt never reached the bank; left out where the API
     *  doesn't say. */
    bankTranId?: string | null;
  };
}) => {
  const { mutate, isPending } = usePost<ITransactionDetail>(
    PAYMENT_ENDPOINTS.verify(payment.id),
    (transaction) => {
      const message = `${transaction.tranId}: Trust Bank reports ${transaction.status.toLowerCase()}`;
      if (transaction.status === "SUCCESS") toast.success(message);
      else toast.info(message);
    },
    [
      ORDER_QUERY_KEYS.detail(orderId),
      ORDER_QUERY_KEYS.tracking(orderId),
      ORDER_QUERY_KEYS.admin,
      PAYMENT_QUERY_KEYS.all,
    ]
  );

  if (!VERIFIABLE.includes(payment.status) || payment.bankTranId === null) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() =>
        mutate(
          {},
          { onError: (error) => toast.error(verifyErrorMessage(error)) }
        )
      }
      disabled={isPending}
      title="Check this payment with Trust Bank again"
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-secondary-dark transition-colors hover:bg-light-dark disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
    >
      {isPending ? (
        <Loader2 size={12} className="animate-spin" />
      ) : (
        <ShieldCheck size={12} />
      )}
      {isPending ? "Checking…" : "Verify with bank"}
    </button>
  );
};

export default VerifyPaymentButton;
