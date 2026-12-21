import {
  IOrder,
  IOrderItem,
  IOrderPayment,
  IOrderShippingAddress,
  OrderStatus,
  PaymentAttemptStatus,
} from "@/src/components/cart/types/order";

/** One row of GET /payment/transactions: a payment attempt. */
export interface ITransaction extends IOrderPayment {
  orderId: string;
  currency: string;
  /** Trust Bank's RefID; null when the attempt never reached the bank. */
  bankTranId: string | null;
  updatedAt: string;
  order: Pick<
    IOrder,
    "id" | "orderNumber" | "phone" | "status" | "paymentStatus"
  > & {
    shippingAddress: Pick<
      IOrderShippingAddress,
      "fullName" | "email" | "phone"
    > | null;
  };
}

/** What Trust Bank answered, kept as it came. `init` is left out on purpose:
 *  apart from its error it holds the merchant's key code. */
export interface IGatewayResponse {
  init?: { error?: string };
  /** What the bank sent along when the customer came back. */
  callback?: Record<string, unknown>;
  /** The bank's answer when the API last asked about the payment. */
  verify?: Record<string, unknown>;
  checkedAt?: string;
  /** Why the payment isn't paid; null once it is. */
  reason?: string | null;
}

/** GET /payment/transactions/:id, and what verifying one returns. */
export interface ITransactionDetail extends Omit<ITransaction, "order"> {
  gatewayResponse: IGatewayResponse | null;
  order: Pick<
    IOrder,
    | "id"
    | "orderNumber"
    | "phone"
    | "status"
    | "paymentStatus"
    | "totalAmount"
    | "currency"
    | "shippingAddress"
    | "note"
    | "paidAt"
    | "cancelledAt"
    | "cancelReason"
    | "createdAt"
  > & {
    /** Null for a guest order. */
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string | null;
    } | null;
    items: Omit<IOrderItem, "image">[];
  };
}

export interface IPaymentBucket {
  count: number;
  amount: number;
}

/** GET /payment/summary. Orders are dated by when they were placed,
 *  transactions by when the payment started. */
export interface IPaymentSummary {
  range: { dateFrom: string | null; dateTo: string | null };
  currency: string;
  /** paid + unpaid + refunded + cancelled = total. */
  orders: {
    total: IPaymentBucket;
    /** Includes orders cancelled after paying. */
    paid: IPaymentBucket;
    /** Still to collect. */
    unpaid: IPaymentBucket;
    refunded: IPaymentBucket;
    /** Cancelled before paying. */
    cancelled: IPaymentBucket;
    byStatus: Record<OrderStatus, number>;
  };
  transactions: {
    received: IPaymentBucket;
    byStatus: Record<PaymentAttemptStatus, IPaymentBucket>;
    /** Successful money only, largest first. */
    byBrand: (IPaymentBucket & { cardBrand: string })[];
    byChannel: (IPaymentBucket & { cardType: string })[];
  };
}

/** Which payments an admin is looking at; "" leaves a filter out. Dates are
 *  days in Bangladesh, YYYY-MM-DD, both included. */
export interface IPaymentFilters {
  dateFrom: string;
  dateTo: string;
  status: PaymentAttemptStatus | "";
  cardBrand: string;
  search: string;
}

export const PAYMENT_ENDPOINTS = {
  summary: "/payment/summary",
  list: "/payment/transactions",
  detail: (id: string) => `/payment/transactions/${id}`,
  verify: (id: string) => `/payment/transactions/${id}/verify`,
};

/** useGet keys a query by its param values alone, so "from 1 Dec" and "to 1
 *  Dec" would share a cache entry. Naming the dates here keeps them apart. */
const rangeKey = (dateFrom: string, dateTo: string) =>
  `${dateFrom || "start"}..${dateTo || "now"}`;

/** Everything shares the "admin-payments" prefix, so invalidating `all`
 *  refreshes the totals, the list and any open payment together. */
export const PAYMENT_QUERY_KEYS = {
  all: ["admin-payments"],
  summary: (dateFrom = "", dateTo = "") => [
    "admin-payments",
    "summary",
    rangeKey(dateFrom, dateTo),
  ],
  list: (dateFrom = "", dateTo = "") => [
    "admin-payments",
    "list",
    rangeKey(dateFrom, dateTo),
  ],
  detail: (id: string) => ["admin-payments", "detail", id],
};
