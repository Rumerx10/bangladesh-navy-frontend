import { IOrder } from "@/src/components/cart/types/order";
import { formatMoney } from "@/src/components/order/orderDisplay";
import {
  RECEIPT_BAND,
  RECEIPT_BODY,
  RECEIPT_DETAILS,
  RECEIPT_TITLE,
  ReceiptCard,
  ReceiptRow,
} from "@/src/components/order/ReceiptCard";
import { Ghost } from "@/src/components/shared/Ghost";
import { cn } from "@/src/lib/utils";
import { IconType } from "react-icons";
import {
  PiBankFill,
  PiCheckFatFill,
  PiLockKeyFill,
  PiPackageFill,
} from "react-icons/pi";

const Stop = ({
  icon: Icon,
  label,
  tile,
}: {
  icon: IconType;
  label: string;
  tile: string;
}) => (
  <div className="w-24 shrink-0">
    <span
      className={cn(
        "mx-auto grid size-16 place-items-center rounded-2xl transition-colors duration-300",
        tile
      )}
    >
      <Icon className="size-9" />
    </span>
    <p className="mt-2 text-[13px] font-medium text-secondary-foreground">
      {label}
    </p>
  </div>
);

/** The way from the shop to the bank. Dots travel along it once the order is
 *  placed and the bank's page is opening. */
const Route = ({ isMoving }: { isMoving: boolean }) => (
  <div className="relative mt-8 h-0.5 min-w-0 flex-1 rounded-full bg-primary/20">
    {isMoving &&
      [0, 0.6, 1.2].map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: `${delay}s` }}
          className="absolute inset-0 opacity-0 motion-safe:animate-[hand-over_1.8s_linear_infinite]"
        >
          <span className="absolute top-1/2 -left-1.25 size-2.5 -translate-y-1/2 rounded-full bg-primary" />
        </span>
      ))}
  </div>
);

/** What the customer sees from pressing Place order until the tab has left
 *  for Trust Bank. The details fill in once the order is placed. */
const PlacingOrder = ({
  order,
  itemCount,
  isFree,
}: {
  /** The placed order; null while it is being placed. */
  order: IOrder | null;
  itemCount: number;
  /** Nothing to pay, so the confirmation page comes next, not the bank. */
  isFree: boolean;
}) => {
  const isLeaving = !!order && !isFree;

  return (
    <ReceiptCard>
      <div className={cn(RECEIPT_BAND, "bg-primary/5")}>
        <div
          aria-hidden
          className="flex w-full max-w-88 items-start justify-center"
        >
          <Stop
            icon={order ? PiCheckFatFill : PiPackageFill}
            label={order ? "Order placed" : "Your order"}
            tile={
              order
                ? "bg-green-600 text-white dark:bg-green-700"
                : "bg-primary text-primary-foreground motion-safe:animate-pulse"
            }
          />
          {!isFree && (
            <>
              <Route isMoving={isLeaving} />
              <Stop
                icon={PiBankFill}
                label="Trust Bank"
                tile={
                  isLeaving
                    ? "bg-primary text-primary-foreground"
                    : "bg-primary/10 text-primary/40"
                }
              />
            </>
          )}
        </div>
        <div role="status">
          <h1 className={cn(RECEIPT_TITLE, "text-foreground")}>
            {isLeaving ? "Taking you to Trust Bank" : "Placing your order"}
          </h1>
          <p className={cn(RECEIPT_BODY, "text-secondary-foreground")}>
            {isLeaving
              ? "Your order is placed. The bank's payment page is opening."
              : isFree
                ? "This takes a moment. Please keep this tab open."
                : "This takes a moment. The bank's payment page comes next."}
          </p>
        </div>
      </div>

      <div className={RECEIPT_DETAILS}>
        <dl className="divide-y divide-border">
          <ReceiptRow label="Order number">
            {order?.orderNumber ?? <Ghost>OR-1000</Ghost>}
          </ReceiptRow>
          <ReceiptRow label="Items">{itemCount}</ReceiptRow>
          <ReceiptRow label={isFree ? "Total" : "Total to pay"}>
            {order ? (
              formatMoney(order.totalAmount, order.currency)
            ) : (
              <Ghost>৳1,500</Ghost>
            )}
          </ReceiptRow>
        </dl>
        {!isFree && (
          <p className="flex items-start gap-3 rounded-lg bg-light px-4 py-3 text-sm leading-relaxed text-secondary-foreground">
            <PiLockKeyFill
              aria-hidden
              size={20}
              className="mt-0.5 shrink-0 text-primary"
            />
            You pay on Trust Bank&apos;s secure page and come back here
            afterwards. Please keep this tab open.
          </p>
        )}
      </div>
    </ReceiptCard>
  );
};

export default PlacingOrder;
