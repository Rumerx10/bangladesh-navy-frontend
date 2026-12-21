"use client";

import { useMemo, useSyncExternalStore } from "react";
import { IOrder } from "@/src/components/cart/types/order";

/** What the confirmation page shows of the order just placed. */
export type PlacedOrder = Pick<
  IOrder,
  | "id"
  | "orderNumber"
  | "status"
  | "paymentStatus"
  | "totalAmount"
  | "currency"
  | "items"
>;

// The order just placed is kept for this tab, because a guest can't fetch an
// order by id afterwards (that needs the account that placed it).
const STORAGE_KEY = "placed-order";

export const savePlacedOrder = (order: IOrder) => {
  const placed: PlacedOrder = {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    totalAmount: order.totalAmount,
    currency: order.currency,
    items: order.items,
  };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(placed));
  } catch {
    // Storage blocked: the confirmation falls back to the number in its URL.
  }
};

const readStored = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

// Nothing else writes the entry while the page is open, so there is nothing
// to subscribe to.
const subscribe = () => () => {};

/** The order saved at checkout, if it is the one with this id or order
 *  number. Empty on the server, so hydration matches. */
export const usePlacedOrder = (key: string): PlacedOrder | null => {
  const stored = useSyncExternalStore(subscribe, readStored, () => null);
  return useMemo(() => {
    if (!stored || !key) return null;
    try {
      const order = JSON.parse(stored) as PlacedOrder;
      return order.id === key || order.orderNumber === key ? order : null;
    } catch {
      return null;
    }
  }, [stored, key]);
};
