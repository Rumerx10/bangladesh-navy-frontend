"use client";

import {
  IOrder,
  IOrderTracking,
  OrderStatus,
  ORDER_QUERY_KEYS,
} from "@/src/components/cart/types/order";
import {
  formatOrderDate,
  itemCountLabel,
} from "@/src/components/order/orderDisplay";
import {
  OrderItemsList,
  OrderSection,
  OrderTrackingView,
} from "@/src/components/order/OrderParts";
import { useGet } from "@/src/hooks/useGet";
import { cn } from "@/src/lib/utils";
import Link from "next/link";
import {
  PiArrowsClockwiseFill,
  PiBagFill,
  PiCreditCardFill,
  PiPackageFill,
  PiPathBold,
  PiUserCircleFill,
  PiXCircleFill,
} from "react-icons/pi";
import { BackButton, CARD_TILES } from "./detail/DetailParts";
import { OrderCustomer } from "./detail/OrderCustomer";
import { OrderPayments } from "./detail/OrderPayments";
import {
  ORDER_ICONS,
  OrderStatusTiles,
} from "@/src/components/order/OrderStatusTiles";
import UpdateOrderStatus from "./Form/UpdateOrderStatus";

const COLUMNS =
  "grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]";

const AdminOrderDetail = ({ id }: { id: string }) => {
  const { data, isLoading, error, refetch } = useGet<IOrder>(
    `/order/${id}`,
    ORDER_QUERY_KEYS.detail(id)
  );
  const {
    data: trackingData,
    isError: isTrackingError,
    refetch: refetchTracking,
  } = useGet<IOrderTracking>(
    `/order/${id}/tracking`,
    ORDER_QUERY_KEYS.tracking(id)
  );
  const order = data?.data;
  const tracking = trackingData?.data;

  if (isLoading) {
    return (
      <div aria-busy>
        <BackButton href="/admin/orders">Back to orders</BackButton>
        <div className="animate-pulse space-y-5">
          <div className="h-26 rounded-xl bg-card" />
          <div className={COLUMNS}>
            <div className="h-96 rounded-xl bg-card" />
            <div className="h-96 rounded-xl bg-card" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    // 400: the id in the URL isn't one the API could have made
    const isMissing = error?.statusCode === 404 || error?.statusCode === 400;
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <p className="font-semibold text-secondary-dark">
          {isMissing ? "Order not found" : "Couldn't load this order"}
        </p>
        <div className="mt-2 flex justify-center gap-4 text-sm text-primary">
          {!isMissing && (
            <button
              type="button"
              onClick={() => refetch()}
              className="cursor-pointer hover:underline"
            >
              Try again
            </button>
          )}
          <Link href="/admin/orders" className="hover:underline">
            Back to orders
          </Link>
        </div>
      </div>
    );
  }

  // From shipping on, the courier and the history make the left column long,
  // so the customer goes right; the two columns then end near each other.
  const isCustomerRight = [
    OrderStatus.SHIPPED,
    OrderStatus.DELIVERED,
    OrderStatus.CANCELLED,
  ].includes(order.status);
  const customerCard = (
    <OrderSection
      title="Customer & delivery"
      icon={PiUserCircleFill}
      iconTile={CARD_TILES.green}
      className={cn("@container", isCustomerRight && "md:max-xl:col-span-2")}
    >
      <OrderCustomer order={order} />
    </OrderSection>
  );

  return (
    <div>
      <BackButton href="/admin/orders">Back to orders</BackButton>
      <div className="space-y-5">
        <header className="flex flex-col gap-5 rounded-xl border border-border bg-card p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span
              aria-hidden
              className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground sm:size-14"
            >
              <PiBagFill className="size-7 sm:size-8" />
            </span>
            <div className="min-w-0">
              <h1 className="flex flex-wrap items-center gap-x-2.5 text-2xl font-semibold tracking-tight text-secondary-dark">
                {order.orderNumber}
                {!order.userId && (
                  <span className="rounded bg-light-dark px-2 text-[13px] leading-6 font-medium tracking-normal text-secondary-foreground">
                    Guest
                  </span>
                )}
              </h1>
              <p className="mt-0.5 text-sm wrap-break-word text-secondary-foreground">
                Placed {formatOrderDate(order.createdAt, true)} by{" "}
                {order.shippingAddress?.fullName ?? order.phone}
              </p>
            </div>
          </div>
          <div className="@container w-full shrink-0 lg:w-104">
            <OrderStatusTiles order={order} />
          </div>
        </header>

        {order.status === OrderStatus.CANCELLED && (
          <section
            aria-label="Cancellation"
            className="flex items-center gap-4 rounded-xl border border-red-200 bg-red-50 p-4 sm:px-5 dark:border-red-500/30 dark:bg-red-950"
          >
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-lg bg-red-600 text-white dark:bg-red-700"
            >
              <PiXCircleFill className="size-6" />
            </span>
            <div className="min-w-0 text-sm">
              <h2 className="text-base font-semibold text-red-800 dark:text-red-300">
                Cancelled
                {order.cancelledAt &&
                  ` on ${formatOrderDate(order.cancelledAt, true)}`}
              </h2>
              <p className="wrap-break-word text-foreground">
                {order.cancelReason || "No reason was given."}
              </p>
            </div>
          </section>
        )}

        <div className={COLUMNS}>
          <div className="flex min-w-0 flex-col gap-5">
            <OrderSection
              title="Progress"
              icon={PiPathBold}
              iconTile={CARD_TILES.navy}
            >
              {tracking ? (
                <OrderTrackingView
                  tracking={tracking}
                  stepIcons={ORDER_ICONS}
                />
              ) : isTrackingError ? (
                <p className="text-sm text-secondary-foreground">
                  Couldn&apos;t load the progress.{" "}
                  <button
                    type="button"
                    onClick={() => refetchTracking()}
                    className="cursor-pointer font-medium text-primary hover:underline"
                  >
                    Try again
                  </button>
                </p>
              ) : (
                <div className="h-24 animate-pulse rounded-lg bg-light-dark" />
              )}
            </OrderSection>
            <OrderSection
              title="Items"
              icon={PiPackageFill}
              iconTile={CARD_TILES.purple}
              action={
                <span className="text-sm text-secondary-foreground">
                  {itemCountLabel(order)}
                </span>
              }
            >
              <OrderItemsList order={order} />
            </OrderSection>
            {!isCustomerRight && customerCard}
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-1">
            <OrderSection
              title="Update status"
              icon={PiArrowsClockwiseFill}
              iconTile={CARD_TILES.navy}
              className="@container"
            >
              <UpdateOrderStatus order={order} />
            </OrderSection>
            <OrderSection
              title="Payment"
              icon={PiCreditCardFill}
              iconTile={CARD_TILES.sky}
            >
              <OrderPayments order={order} />
            </OrderSection>
            {isCustomerRight && customerCard}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetail;
