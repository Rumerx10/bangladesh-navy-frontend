"use client";

import {
  ATTEMPT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  paymentMethodLabel,
} from "@/src/components/admin/payments/paymentDisplay";
import {
  formatMoney,
  formatOrderDate,
} from "@/src/components/order/orderDisplay";
import { useMyOrders } from "@/src/components/order/useMyOrders";
import { CreditCard, Shield } from "lucide-react";
import Link from "next/link";

/** Cards are typed in on Trust Bank's own page, so there are none to list
 *  here: only the ways to pay, and what recent orders were paid with. */
const PaymentMethodsClient = () => {
  const { orders, isLoading, isError } = useMyOrders({ page: 1 });
  const payments = orders.flatMap((order) =>
    order.payments
      .filter(({ status }) => status === "SUCCESS" || status === "REFUNDED")
      .map((payment) => ({ payment, order }))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-heading font-bold text-foreground">
          Payment Methods
        </h1>
        <p className="mt-1 text-sm text-secondary-foreground">
          How you can pay, and how you paid for your recent orders
        </p>
      </div>

      <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Shield aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
          <p className="min-w-0 text-sm text-secondary-foreground">
            You enter your card or account on Trust Bank&apos;s secure page each
            time you pay. We never see or save your card number, so there are no
            saved cards to manage here.
          </p>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {Object.values(PAYMENT_METHOD_LABELS).map((label) => (
            <li
              key={label}
              className="rounded-full border border-border bg-light px-3 py-1.5 text-sm font-medium text-foreground"
            >
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-border bg-card">
        <h2 className="border-b border-border px-4 py-3 text-base font-semibold text-foreground sm:px-5">
          Recent payments
        </h2>
        {isLoading ? (
          <div aria-busy className="space-y-3 p-4 sm:p-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-lg bg-light-dark"
              />
            ))}
          </div>
        ) : isError || payments.length === 0 ? (
          <p className="p-6 text-center text-sm text-secondary-foreground">
            {isError
              ? "Your payments couldn't be loaded. Refresh the page to try again."
              : "Nothing paid on your recent orders yet."}
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {payments.map(({ payment, order }) => (
              <li
                key={payment.id}
                className="flex items-center gap-3 px-4 py-3.5 sm:px-5"
              >
                <span
                  aria-hidden
                  className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
                >
                  <CreditCard className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold wrap-anywhere text-foreground">
                    {paymentMethodLabel(payment) ?? "Method not reported"}
                  </p>
                  <p className="mt-0.5 text-[13px] wrap-anywhere text-secondary-foreground">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    , {formatOrderDate(payment.paidAt ?? payment.createdAt)}
                  </p>
                </div>
                <p className="shrink-0 text-right text-sm font-semibold whitespace-nowrap text-foreground tabular-nums">
                  {formatMoney(payment.amount, order.currency)}
                  <span className="block text-[13px] font-normal text-muted-foreground">
                    {ATTEMPT_STATUS_LABELS[payment.status]}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default PaymentMethodsClient;
