// ─── Order types (match the backend's /order API) ───

import { ProductCategory } from "@/src/components/admin/ContentManagement/products/types";

/** Most of one product a single order line may carry (OrderItemDto max). */
export const MAX_ORDER_ITEM_QUANTITY = 100;

export enum OrderStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  PROCESSING = "PROCESSING",
  SHIPPED = "SHIPPED",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

export enum PaymentStatus {
  UNPAID = "UNPAID",
  PAID = "PAID",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

export type PaymentAttemptStatus =
  "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED" | "REFUNDED";

/** Contact and delivery details copied onto the order when it was placed. */
export interface IOrderShippingAddress {
  /** The saved address it was copied from; null if that was deleted. */
  userAddressId: string | null;
  fullName: string;
  /** The account's email when ordering; null for a guest order. */
  email: string | null;
  phone: string;
  address: string;
  city: string;
  postcode: string | null;
  country: string;
}

export interface IOrderItem {
  id: string;
  productId: string;
  productNameEn: string;
  productNameBn: string | null;
  chartCode: string | null;
  category: ProductCategory | null;
  image: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface IOrderPayment {
  id: string;
  tranId: string;
  status: PaymentAttemptStatus;
  amount: number;
  /** Trust Bank channel: ITCL, VM (Visa/Mastercard) or MB (mobile
   *  banking). */
  cardBrand: string | null;
  /** Exact channel, e.g. "VM-Visa Master Card". */
  cardType: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface IOrder {
  id: string;
  orderNumber: string;
  /** The customer's account; null for a guest order, or one staff placed
   *  for a customer without an account. */
  userId: string | null;
  /** The mobile number the order was placed with; it also tracks the order
   *  without signing in. */
  phone: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  currency: string;
  /** Null when the order was placed without an address. */
  shippingAddress: IOrderShippingAddress | null;
  note: string | null;
  paidAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  courierName: string | null;
  trackingNumber: string | null;
  items: IOrderItem[];
  /** Payment attempts, newest first. */
  payments: IOrderPayment[];
  createdAt: string;
  updatedAt: string;
}

export interface IOrderTrackingStep {
  status: OrderStatus;
  /** The order has reached this step. */
  completed: boolean;
  /** This is where the order is now. */
  current: boolean;
  at: string | null;
}

export interface IOrderTrackingEvent {
  id: string;
  status: OrderStatus;
  note: string | null;
  createdAt: string;
}

export interface IOrderTracking {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  courierName: string | null;
  trackingNumber: string | null;
  /** PENDING → … → DELIVERED; SHIPPED is left out for digital-only orders. */
  steps: IOrderTrackingStep[];
  /** Every status change, oldest first. */
  events: IOrderTrackingEvent[];
  createdAt: string;
  updatedAt: string;
}

<<<<<<< HEAD
=======
/** POST /payment/orders/:orderId/trust-bank: one payment attempt. The API
 *  takes the amount from the order. */
export interface IPaymentSession {
  tranId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  /** Trust Bank's hosted page. Open it in the whole tab: the bank refuses to
   *  be framed. */
  paymentUrl: string;
}

/** The `status` the API puts on /payment/result when the bank sends the
 *  customer back. Anyone can type that URL, so it only chooses wording; the
 *  order's own paymentStatus says whether it was paid. */
export type PaymentResultStatus =
  "success" | "failed" | "cancelled" | "pending";

/** POST /payment/transactions/:id/verify (admins): a payment attempt after
 *  checking it with Trust Bank again. */
export interface IPaymentTransaction {
  id: string;
  tranId: string;
  orderId: string;
  status: PaymentAttemptStatus;
  amount: number;
  currency: string;
  cardBrand: string | null;
  cardType: string | null;
  /** Trust Bank's own reference for the payment. */
  bankTranId: string | null;
  paidAt: string | null;
  gatewayResponse: Record<string, unknown> | null;
  order: Pick<
    IOrder,
    "id" | "orderNumber" | "status" | "paymentStatus" | "totalAmount" | "items"
  >;
}

>>>>>>> 0a998ec4e61138313728a37a60482e387ad8a2ad
/** One product on a new order. The API prices it from the catalogue. */
export type IOrderLinePayload = { productId: string; quantity: number };

/** A delivery address typed in for an order. */
export type IOrderAddressPayload = {
  label?: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postcode?: string;
  country?: string;
};

/** Body of POST /order. `phone` (a Bangladesh mobile) and `items` always; a
 *  guest must also send `address`, while a signed-in customer may send
 *  `addressId` (a saved address) or `address` — never both. Type aliases
 *  rather than interfaces, so they fit the mutation hooks'
 *  `Record<string, unknown>` body. */
export type ICreateOrderPayload = {
  phone: string;
  items: IOrderLinePayload[];
  addressId?: string;
  address?: IOrderAddressPayload;
  note?: string;
};

/** Body of POST /order/admin: an order staff place for a customer who phoned
 *  or walked in. The address is kept on the order only; `userId` links a
 *  registered customer, so the order shows in their My Orders. */
export type IAdminCreateOrderPayload = {
  phone: string;
  items: IOrderLinePayload[];
  address: IOrderAddressPayload;
  note?: string;
  userId?: string;
};

/** Query-key roots, so a placed or cancelled order refreshes every list. */
export const ORDER_QUERY_KEYS = {
  mine: ["my-orders"],
  detail: (id: string) => ["order", id],
  tracking: (id: string) => ["order-tracking", id],
  admin: ["admin-orders"],
  /** The public lookup by order number and/or mobile, for guests. */
  track: ["order-track"],
};
