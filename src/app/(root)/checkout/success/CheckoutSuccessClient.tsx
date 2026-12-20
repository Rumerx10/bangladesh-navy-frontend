"use client";

import { IOrder, ORDER_QUERY_KEYS } from "@/src/components/cart/types/order";
import { useAccountStatus } from "@/src/components/layout/rootLayout/Header/useAccountStatus";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/src/components/order/OrderBadges";
import {
  canPayOrder,
  formatMoney,
  itemCountLabel,
} from "@/src/components/order/orderDisplay";
<<<<<<< HEAD
=======
import PayNowButton from "@/src/components/order/PayNowButton";
>>>>>>> 0a998ec4e61138313728a37a60482e387ad8a2ad
import {
  PlacedOrder,
  usePlacedOrder,
} from "@/src/components/order/placedOrder";
import { useGet } from "@/src/hooks/useGet";
import { CheckCircle2, Package, PackageSearch } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const CheckoutSuccessClient = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order") ?? "";
  const accountStatus = useAccountStatus();
  const isSignedIn = accountStatus === "signed-in";
  // Saved at checkout, so a guest sees the order too.
  const placed = usePlacedOrder(orderId);

  // An order can be fetched by id only by the account that placed it.
  const { data, isLoading } = useGet<IOrder>(
    `/order/${orderId}`,
    ORDER_QUERY_KEYS.detail(orderId),
    undefined,
    { enabled: !!orderId && isSignedIn }
  );
  const order: PlacedOrder | null = data?.data ?? placed;
  const orderNumber = order?.orderNumber ?? searchParams.get("number") ?? "";
  const isOrderLoading =
    !order && (accountStatus === "loading" || (isSignedIn && isLoading));
  const trackHref = orderNumber
    ? `/track-order?number=${encodeURIComponent(orderNumber)}`
    : "/track-order";

  return (
    <div className="container px-4">
      <div className="below-site-header mx-auto flex max-w-lg flex-col items-center gap-5 pb-16 text-center lg:pb-24">
        <div className="grid size-20 place-items-center rounded-full bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400">
          <CheckCircle2 size={40} />
        </div>

        <div className="space-y-2">
          <h1 className="text-heading font-bold text-foreground">
            Your order is placed
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {isSignedIn
              ? "We'll review it and update its status as it moves along. You can follow every step from My Orders."
              : "We'll review it and call the mobile number you gave. Keep your order number: you can track the order with it, or with your mobile number."}
          </p>
        </div>

        {(orderId || orderNumber) && (
          <div className="w-full rounded-xl border border-border bg-card p-5 text-left">
            {isOrderLoading ? (
              <div className="space-y-3">
                <div className="h-5 w-48 animate-pulse rounded bg-light-dark" />
                <div className="h-4 w-32 animate-pulse rounded bg-light-dark" />
              </div>
            ) : order ? (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div className="col-span-2">
                  <dt className="text-xs text-muted-foreground">
                    Order number
                  </dt>
                  <dd className="font-semibold text-foreground select-all">
                    {order.orderNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Total</dt>
                  <dd className="font-semibold text-foreground">
                    {formatMoney(order.totalAmount, order.currency)}
                    <span className="ml-1 font-normal text-muted-foreground">
                      ({itemCountLabel(order)})
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Status</dt>
                  <dd className="mt-0.5 flex flex-wrap gap-1.5">
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </dd>
                </div>
              </dl>
            ) : orderNumber ? (
              <div className="text-sm">
                <p className="text-xs text-muted-foreground">Order number</p>
                <p className="font-semibold text-foreground select-all">
                  {orderNumber}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Order details aren&apos;t available right now. You&apos;ll find
                the order in My Orders.
              </p>
            )}
          </div>
        )}

        {order && canPayOrder(order) && (
          <div className="w-full space-y-2">
            <PayNowButton
              orderId={order.id}
              status={order.status}
              paymentStatus={order.paymentStatus}
              className="w-full py-3"
            />
            <p className="text-xs text-muted-foreground">
              The order is waiting for payment. You&apos;ll pay on Trust
              Bank&apos;s secure page, then come back here.
            </p>
          </div>
        )}

        <div className="flex w-full flex-col gap-3 sm:flex-row">
          {isSignedIn ? (
            <Link
              href={orderId ? `/orders/${orderId}` : "/account/orders"}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-opacity hover:opacity-90"
            >
              <Package size={16} />
              {orderId ? "View order" : "My orders"}
            </Link>
          ) : (
            <Link
              href={trackHref}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground no-underline transition-opacity hover:opacity-90"
            >
              <PackageSearch size={16} />
              Track order
            </Link>
          )}
          <Link
            href="/products"
            className="flex flex-1 items-center justify-center rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-foreground no-underline transition-colors hover:bg-light"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccessClient;
