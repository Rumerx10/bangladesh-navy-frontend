import { ATTEMPT_STATUSES, PAYMENT_METHOD_LABELS } from "./paymentDisplay";
import { IPaymentBucket, IPaymentSummary } from "./types";

/** The summary's name for paid attempts with no payment type from the bank. */
const NOT_REPORTED = "UNKNOWN";

export type OrderPart = Exclude<
  keyof IPaymentSummary["orders"],
  "byStatus" | "total"
>;

export const ORDER_PART_LABELS: Record<OrderPart, string> = {
  paid: "Received",
  unpaid: "To collect",
  refunded: "Refunded",
  cancelled: "Cancelled unpaid",
};

/** Money received per payment type. Types nobody used are listed too, and
 *  so is any the bank reports that we have no name for. */
export const methodTotals = ({ transactions }: IPaymentSummary) => {
  const used = new Set(transactions.byBrand.map(({ cardBrand }) => cardBrand));
  return [
    ...transactions.byBrand,
    ...[...Object.keys(PAYMENT_METHOD_LABELS), NOT_REPORTED]
      .filter((cardBrand) => !used.has(cardBrand))
      .map((cardBrand) => ({ cardBrand, count: 0, amount: 0 })),
  ].map((method) => ({
    ...method,
    label:
      PAYMENT_METHOD_LABELS[method.cardBrand] ??
      (method.cardBrand === NOT_REPORTED ? "Not reported" : method.cardBrand),
  }));
};

export const sumBuckets = (buckets: IPaymentBucket[]): IPaymentBucket => ({
  count: buckets.reduce((sum, { count }) => sum + count, 0),
  // in paisa, so adding many amounts doesn't drift
  amount:
    buckets.reduce((sum, { amount }) => sum + Math.round(amount * 100), 0) /
    100,
});

export const attemptTotal = ({ transactions }: IPaymentSummary) =>
  sumBuckets(ATTEMPT_STATUSES.map((status) => transactions.byStatus[status]));
