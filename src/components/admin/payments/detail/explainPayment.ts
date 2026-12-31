import { formatOrderDate } from "@/src/components/order/orderDisplay";
import { OrderStatus, PaymentStatus } from "@/src/components/cart/types/order";
import { paymentMethodLabel } from "../paymentDisplay";
import { ITransactionDetail } from "../types";

/** The API's reasons for an unpaid attempt, as an admin would say them. */
const REASONS: Record<string, string> = {
  "Not paid when the customer returned from the bank":
    "The customer came back from Trust Bank without paying. If they say they did pay, verify with the bank.",
  "Not paid yet (REQ)":
    "The customer opened Trust Bank's page but hasn't paid yet.",
  "Rejected by the bank":
    "Trust Bank rejected the payment. The customer can try again from their order.",
  "Cancelled at the bank":
    "The payment was cancelled on Trust Bank's page before it was made.",
};

/** "Bank reports PAID, but OrderID, Amount did not match" */
const MISMATCH = /^Bank reports PAID, but (.+) did not match$/;
const MISMATCH_FIELDS: Record<string, string> = {
  OrderID: "transaction number",
  RefID: "bank reference",
  MerchantID: "merchant ID",
  Amount: "amount",
};

const explainReason = (reason: string) => {
  const mismatch = reason.match(MISMATCH);
  if (mismatch) {
    const fields = mismatch[1]
      .split(", ")
      .map((field) => MISMATCH_FIELDS[field] ?? field)
      .join(", ");
    return `Trust Bank says this was paid, but some details differ from ours: ${fields}. Check with the bank before treating the order as paid.`;
  }
  return REASONS[reason] ?? reason;
};

/** What happened to a payment and what an admin can do about it. */
export const explainPayment = (payment: ITransactionDetail): string => {
  const { status, order, gatewayResponse } = payment;

  if (status === "SUCCESS") {
    const method = paymentMethodLabel(payment);
    const how = [
      "Paid",
      method && `with ${method}`,
      payment.paidAt && `on ${formatOrderDate(payment.paidAt, true)}`,
    ]
      .filter(Boolean)
      .join(" ");
    return order.status === OrderStatus.CANCELLED &&
      order.paymentStatus === PaymentStatus.PAID
      ? `${how}. The order has since been cancelled, so check whether a refund is due.`
      : `${how}.`;
  }
  if (status === "REFUNDED") return "The money went back to the customer.";

  const startError = gatewayResponse?.init?.error;
  if (!payment.bankTranId) {
    return [
      "This attempt never reached Trust Bank, so there is nothing to verify.",
      startError && `The error was: ${startError}`,
    ]
      .filter(Boolean)
      .join(" ");
  }
  const reason = gatewayResponse?.reason ?? startError;
  if (
    status === "PENDING" &&
    order.status === OrderStatus.CANCELLED &&
    !(reason && MISMATCH.test(reason))
  ) {
    return "The order was cancelled before this payment was finished, so nothing is due. If the customer says they paid, verify with the bank.";
  }
  if (reason) return explainReason(reason);
  if (status === "PENDING") {
    return "The customer hasn't finished paying. Verify with the bank to see if anything changed.";
  }
  return status === "CANCELLED"
    ? "This attempt was cancelled before it was paid."
    : "This attempt wasn't paid.";
};
