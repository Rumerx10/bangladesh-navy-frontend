import {
  AttemptStatusBadge,
  paymentMethodLabel,
} from "@/src/components/admin/payments/paymentDisplay";
import { IOrder } from "@/src/components/cart/types/order";
import {
  formatMoney,
  formatOrderDate,
  shownAttemptStatus,
} from "@/src/components/order/orderDisplay";
import Link from "next/link";
import VerifyPaymentButton from "../VerifyPaymentButton";

/** What the order costs, when it was paid, and every try at paying it. */
export const OrderPayments = ({ order }: { order: IOrder }) => (
  <div>
    <dl className="flex flex-wrap justify-between gap-x-6 gap-y-3">
      <div>
        <dt className="text-[13px] leading-5 text-muted-foreground">Total</dt>
        <dd className="text-2xl font-semibold text-secondary-dark">
          {formatMoney(order.totalAmount, order.currency)}
        </dd>
      </div>
      {order.paidAt && (
        <div>
          <dt className="text-[13px] leading-5 text-muted-foreground">
            Paid on
          </dt>
          <dd className="text-sm leading-8 font-medium text-foreground">
            {formatOrderDate(order.paidAt, true)}
          </dd>
        </div>
      )}
    </dl>

    <div className="mt-4 border-t border-border pt-4">
      {order.payments.length === 0 ? (
        <p className="text-sm text-secondary-foreground">
          The customer hasn&apos;t tried to pay yet.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {order.payments.map((payment) => (
            <li key={payment.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <Link
                  href={`/admin/payments/${payment.id}`}
                  className="text-sm font-medium break-all text-secondary-dark hover:text-primary hover:underline"
                >
                  {payment.tranId}
                </Link>
                <AttemptStatusBadge
                  status={shownAttemptStatus(payment.status, order.status)}
                />
              </div>
              <div className="mt-1.5 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
                <p className="text-[13px] leading-5 text-secondary-foreground">
                  {[
                    paymentMethodLabel(payment),
                    formatMoney(payment.amount, order.currency),
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  <span className="block">
                    {formatOrderDate(payment.createdAt, true)}
                  </span>
                </p>
                <VerifyPaymentButton
                  orderId={order.id}
                  payment={payment}
                  className="h-9 gap-1.5 rounded-lg px-3 text-[13px] [&>svg]:size-4"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
);
