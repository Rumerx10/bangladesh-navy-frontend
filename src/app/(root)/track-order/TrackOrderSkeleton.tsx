import { OrderStatus } from "@/src/components/cart/types/order";
import { ORDER_STATUS_LABELS } from "@/src/components/order/orderDisplay";
import { OrderSection } from "@/src/components/order/OrderParts";
import { Ghost, GhostLine } from "@/src/components/shared/Ghost";
import { Skeleton } from "@/src/components/ui/skeleton";
import { ReactNode } from "react";
import { PiPackageFill } from "react-icons/pi";

export const LABEL = "mb-1.5 block text-[15px] font-medium text-foreground";
export const PLACED_ROW =
  "mb-5 flex flex-wrap items-center justify-between gap-x-2 gap-y-3 text-[13px] text-muted-foreground";

// centred on the step's icon where the two sit side by side
const STEP_TEXT =
  "flex min-h-10 min-w-0 flex-col justify-center sm:mt-2 sm:block sm:min-h-0 sm:px-1";

const STEPS = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PROCESSING,
  OrderStatus.SHIPPED,
  OrderStatus.DELIVERED,
];

export const RequiredMark = () => (
  <span aria-hidden className="text-rose-600">
    *
  </span>
);

export const TrackOrderLayout = ({
  form,
  children,
}: {
  form: ReactNode;
  children?: ReactNode;
}) => (
  <div className="container px-4">
    <div className="below-site-header mx-auto flex max-w-3xl flex-col gap-6 pb-16 lg:pb-24">
      <div className="space-y-2 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
          <PiPackageFill aria-hidden size={36} />
        </div>
        <h1 className="text-section-title font-bold text-foreground">
          Track an order
        </h1>
        <p className="text-[15px] text-balance text-muted-foreground sm:text-base">
          Enter the order number from your confirmation and the mobile number
          you ordered with. No account needed.
        </p>
      </div>
      <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
        {form}
      </div>
      {children}
    </div>
  </div>
);

/** An order while it is looked up, as tall as one that was just placed. */
export const OrderSkeleton = () => (
  <div>
    <p role="status" className="sr-only">
      Looking up your order…
    </p>
    <div aria-hidden>
      <OrderSection
        title={<GhostLine>OR-1000</GhostLine>}
        icon={PiPackageFill}
        iconTile="animate-pulse bg-primary/10 text-transparent"
        isLarge
        action={
          <div className="flex gap-1.5">
            <Skeleton className="h-7.5 w-20 rounded-full" />
            <Skeleton className="h-7.5 w-18 rounded-full" />
          </div>
        }
      >
        <div className={PLACED_ROW}>
          <p>
            <Ghost>Placed 12 Dec 2026, 11:12 am</Ghost>
          </p>
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:gap-0">
            {STEPS.map((status, index) => (
              <div
                key={status}
                className="relative flex gap-3 sm:flex-1 sm:flex-col sm:items-center sm:text-center"
              >
                {index < STEPS.length - 1 && (
                  <span className="absolute top-10 left-4.75 h-[calc(100%-24px)] w-0.5 bg-light-silver sm:top-4.75 sm:left-[calc(50%+20px)] sm:h-0.5 sm:w-[calc(100%-40px)]" />
                )}
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className={STEP_TEXT}>
                  <p className="text-[15px] font-medium">
                    <GhostLine>{ORDER_STATUS_LABELS[status]}</GhostLine>
                  </p>
                  {index === 0 && (
                    <p className="text-[13px] [&>span]:whitespace-nowrap">
                      <GhostLine>12 Dec 2026,</GhostLine>{" "}
                      <GhostLine>11:12 am</GhostLine>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div>
            <p className="text-base font-semibold">
              <GhostLine>History</GhostLine>
            </p>
            <div className="mt-3 border-l border-border pl-5">
              <p className="text-[15px] font-medium">
                <GhostLine>{ORDER_STATUS_LABELS.PENDING}</GhostLine>
              </p>
              <p className="text-[13px]">
                <GhostLine>12 Dec 2026, 11:12 am</GhostLine>
              </p>
            </div>
          </div>
        </div>
      </OrderSection>
    </div>
  </div>
);

/** The page before the browser has read the link it was opened with. */
export const TrackOrderSkeleton = () => (
  <TrackOrderLayout
    form={
      <div
        aria-hidden
        className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <div>
          <p className={LABEL}>
            Order number <RequiredMark />
          </p>
          <Skeleton className="h-12 rounded-lg" />
        </div>
        <div>
          <p className={LABEL}>
            Mobile number <RequiredMark />
          </p>
          <Skeleton className="h-12 rounded-lg" />
        </div>
        <Skeleton className="h-12 rounded-lg sm:w-28" />
      </div>
    }
  />
);
