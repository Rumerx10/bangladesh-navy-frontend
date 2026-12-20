"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

import {
  IPaymentSession,
  ORDER_QUERY_KEYS,
} from "@/src/components/cart/types/order";
import { IGenericErrorResponse } from "@/src/components/shared/types/common";
import { usePost } from "@/src/hooks/usePost";

/** What to tell the customer when Trust Bank's page couldn't be opened. */
export const startPaymentErrorMessage = (
  error: IGenericErrorResponse | null | undefined
) => {
  switch (error?.statusCode) {
    case 404:
      // "Order not found" from the API; anything else ("Cannot POST …") means
      // the API has no payment route, which a customer can't act on.
      return error?.message === "Order not found"
        ? "This order couldn't be found."
        : "Online payment isn't available right now. Please try again later.";
    case 409:
      return "This order is already paid.";
    case 429:
      return "Too many payment attempts. Please wait a few minutes and try again.";
    case 502:
      return "Trust Bank isn't available right now. Please try again in a moment.";
  }
  // Server faults ("BASE_URL is not set", …) mean nothing to a customer.
  if ((error?.statusCode ?? 500) >= 500) {
    return "Couldn't start the payment. Please try again in a moment.";
  }
  // The API's own messages ("This order was cancelled and cannot be paid", …)
  // are written for customers.
  return typeof error?.message === "string" && error.message.trim()
    ? error.message
    : "Couldn't start the payment. Please try again.";
};

const isWebUrl = (value: unknown): value is string => {
  if (typeof value !== "string") return false;
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
};

type StartPaymentOptions = {
  /** Where the browser's Back button should land after the customer leaves
   *  for the bank, when it shouldn't be this page. */
  returnTo?: string;
  onError?: (error: IGenericErrorResponse) => void;
};

/** Starts a Trust Bank payment for an order and sends the whole tab to the
 *  bank's page (it can't be framed). Each call makes a new attempt at the
 *  bank, so `isStarting` stays true until the tab has left. */
export const useStartPayment = () => {
  const queryClient = useQueryClient();
  const [isRedirecting, setIsRedirecting] = useState(false);
  // Set once the tab is on its way to the bank.
  const leftForBank = useRef<{ returnTo?: string } | null>(null);

  const { mutate, isPending, error, reset } = usePost<IPaymentSession>();

  // The order may have been paid, cancelled or retried elsewhere.
  const refreshOrders = useCallback(() => {
    for (const key of [
      ORDER_QUERY_KEYS.mine,
      ORDER_QUERY_KEYS.track,
      ["order"],
      ["order-tracking"],
    ]) {
      queryClient.invalidateQueries({ queryKey: key });
    }
  }, [queryClient]);

  // Back from the bank's page, the browser may restore this page exactly as
  // it was left: still "redirecting", with the order's old payment status.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted || !leftForBank.current) return;
      const { returnTo } = leftForBank.current;
      leftForBank.current = null;
      if (returnTo) {
        // The URL already says returnTo; load that page for real.
        window.location.reload();
        return;
      }
      setIsRedirecting(false);
      reset();
      refreshOrders();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [reset, refreshOrders]);

  const startPayment = useCallback(
    (orderId: string, { returnTo, onError }: StartPaymentOptions = {}) => {
      const fail = (err: IGenericErrorResponse) => {
        toast.error(startPaymentErrorMessage(err));
        // Already paid, or cancelled meanwhile: show the order as it is now.
        if (err.statusCode === 409 || err.statusCode === 400) refreshOrders();
        onError?.(err);
      };

      mutate(
        { endpoint: `/payment/orders/${orderId}/trust-bank`, data: {} },
        {
          onSuccess: (session) => {
            if (!isWebUrl(session?.paymentUrl)) {
              fail({
                statusCode: 502,
                message: "",
                errorMessages: [],
              });
              return;
            }
            leftForBank.current = { returnTo };
            setIsRedirecting(true);
            if (returnTo) {
              // Swap this history entry, so Back from the bank lands on
              // returnTo. Passing Next's own state keeps its router out of it.
              window.history.replaceState(window.history.state, "", returnTo);
            }
            window.location.assign(session.paymentUrl);
          },
          onError: fail,
        }
      );
    },
    [mutate, refreshOrders]
  );

  return { startPayment, isStarting: isPending || isRedirecting, error };
};
