import {
  IOrder,
  OrderStatus,
  PaymentStatus,
} from "@/src/components/cart/types/order";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  isPaymentCancelled,
  paymentStatusLabel,
  paymentStatusStyle,
} from "@/src/components/order/orderDisplay";
import { cn } from "@/src/lib/utils";
import { IconType } from "react-icons";
import {
  PiArrowUUpLeftBold,
  PiClockCountdownFill,
  PiGearSixFill,
  PiHandCoinsFill,
  PiHandshakeFill,
  PiHouseLineFill,
  PiMoneyWavyFill,
  PiProhibitBold,
  PiTruckFill,
  PiWarningCircleFill,
  PiXCircleFill,
} from "react-icons/pi";

export const ORDER_ICONS: Record<OrderStatus, IconType> = {
  [OrderStatus.PENDING]: PiClockCountdownFill,
  [OrderStatus.CONFIRMED]: PiHandshakeFill,
  [OrderStatus.PROCESSING]: PiGearSixFill,
  [OrderStatus.SHIPPED]: PiTruckFill,
  [OrderStatus.DELIVERED]: PiHouseLineFill,
  [OrderStatus.CANCELLED]: PiXCircleFill,
};

const PAYMENT_ICONS: Record<PaymentStatus, IconType> = {
  [PaymentStatus.UNPAID]: PiHandCoinsFill,
  [PaymentStatus.PAID]: PiMoneyWavyFill,
  [PaymentStatus.FAILED]: PiWarningCircleFill,
  [PaymentStatus.REFUNDED]: PiArrowUUpLeftBold,
};

/** Where the order stands and whether it is paid, side by side in the colours
 *  of their badges elsewhere. Sized for the `@container` it sits in: a narrow
 *  card needs the smaller icon for "Processing" to fit. */
export const OrderStatusTiles = ({
  order,
}: {
  order: Pick<IOrder, "status" | "paymentStatus">;
}) => (
  <dl className="grid grid-cols-2 gap-2 @sm:gap-3">
    <StatusTile
      icon={ORDER_ICONS[order.status]}
      label="Order status"
      value={ORDER_STATUS_LABELS[order.status]}
      colors={ORDER_STATUS_STYLES[order.status]}
    />
    <StatusTile
      icon={
        isPaymentCancelled(order)
          ? PiProhibitBold
          : PAYMENT_ICONS[order.paymentStatus]
      }
      label="Payment"
      // the label already says it is about the payment
      value={
        order.paymentStatus === PaymentStatus.FAILED &&
        !isPaymentCancelled(order)
          ? "Failed"
          : paymentStatusLabel(order)
      }
      colors={paymentStatusStyle(order)}
    />
  </dl>
);

const StatusTile = ({
  icon: Icon,
  label,
  value,
  colors,
}: {
  icon: IconType;
  label: string;
  value: string;
  colors: string;
}) => (
  <div
    className={cn(
      "flex min-w-0 items-center gap-2 rounded-lg border px-2 py-2.5 @sm:gap-2.5 @sm:px-2.5",
      colors
    )}
  >
    {/* bg-current: the tile takes the status's own text colour. Under 18rem
        (a 320px phone) the icon makes way, so "Processing" still fits */}
    <span
      aria-hidden
      className="grid size-8 shrink-0 place-items-center rounded-lg bg-current @max-2xs:hidden @sm:size-10"
    >
      <Icon className="size-5 text-white @sm:size-6 dark:text-slate-900" />
    </span>
    <div className="min-w-0">
      <dt className="text-[13px] leading-5 whitespace-nowrap text-secondary-foreground">
        {label}
      </dt>
      <dd className="text-[15px] leading-5 font-semibold">{value}</dd>
    </div>
  </div>
);
