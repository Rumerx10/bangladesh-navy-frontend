"use client";

import {
  formatMoney,
  formatOrderDate,
} from "@/src/components/order/orderDisplay";
import {
  OrderItemsList,
  OrderSection,
} from "@/src/components/order/OrderParts";
import { useGet } from "@/src/hooks/useGet";
import { cn } from "@/src/lib/utils";
import {
  CalendarCheck,
  CalendarDays,
  CalendarX,
  CircleUserRound,
  ExternalLink,
  Hash,
  LucideIcon,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ReceiptText,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";
import {
  PiArrowLeftBold,
  PiBagFill,
  PiCreditCardFill,
  PiPackageFill,
  PiUserCircleFill,
} from "react-icons/pi";
import { BankResponse, countBankFields } from "./detail/BankResponse";
import { OrderStatusTiles } from "./detail/OrderStatusTiles";
import { PaymentStatusPanel } from "./detail/PaymentStatusPanel";
import { paymentMethodLabel } from "./paymentDisplay";
import {
  ITransactionDetail,
  PAYMENT_ENDPOINTS,
  PAYMENT_QUERY_KEYS,
} from "./types";

const PaymentPreview = ({ id }: { id: string }) => {
  const { data, isLoading, error, refetch } = useGet<ITransactionDetail>(
    PAYMENT_ENDPOINTS.detail(id),
    PAYMENT_QUERY_KEYS.detail(id)
  );
  const payment = data?.data;

  if (isLoading) {
    return (
      <div aria-busy>
        <BackToPayments />
        <div className="animate-pulse space-y-5">
          <div className="h-14 w-72 rounded bg-light-dark" />
          <div className="h-24 rounded-xl bg-card" />
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <div className="h-72 rounded-xl bg-card" />
            <div className="h-72 rounded-xl bg-card" />
          </div>
        </div>
      </div>
    );
  }

  if (!payment) {
    // 400: the id in the URL isn't one the API could have made
    const isMissing = error?.statusCode === 404 || error?.statusCode === 400;
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <p className="font-semibold text-secondary-dark">
          {isMissing ? "Payment not found" : "Couldn't load this payment"}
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
          <Link href="/admin/payments" className="hover:underline">
            Back to payments
          </Link>
        </div>
      </div>
    );
  }

  const { order, gatewayResponse } = payment;
  const address = order.shippingAddress;
  const phone = address?.phone ?? order.phone;
  const account = order.user
    ? [order.user.firstName, order.user.lastName].filter(Boolean).join(" ")
    : null;
  const bankField = (name: string) => {
    const value = gatewayResponse?.verify?.[name];
    return typeof value === "string" && value.trim() ? value : null;
  };
  const paidFrom = bankField("PAN") ?? bankField("TBMM_Account");
  const serviceCharge = Number(bankField("ServiceCharge") ?? 0);

  // a long bank answer fills the left column by itself; otherwise the items
  // go there too, so the two columns end near each other
  const isBankAnswerLong = countBankFields(gatewayResponse) > 8;
  const itemsCard = (
    <OrderSection title="Items" icon={PiPackageFill} iconTile={TILES.purple}>
      <OrderItemsList
        // this endpoint sends no product pictures
        showImages={false}
        order={{
          ...order,
          items: order.items.map((item) => ({ ...item, image: null })),
        }}
      />
    </OrderSection>
  );

  return (
    <div className="space-y-5">
      <div>
        <BackToPayments />
        <h1 className="text-2xl font-semibold tracking-tight break-all text-secondary-dark">
          {payment.tranId}
        </h1>
        <p className="mt-0.5 text-sm text-secondary-foreground">
          Started {formatOrderDate(payment.createdAt, true)}
        </p>
      </div>

      <PaymentStatusPanel payment={payment} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <section className="rounded-xl border border-border bg-card">
            <OrderSection
              title="Payment details"
              icon={PiCreditCardFill}
              iconTile={TILES.sky}
              className="border-0"
            >
              <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                <Fact icon={Wallet} label="Method">
                  {paymentMethodLabel(payment) ?? "Not chosen yet"}
                </Fact>
                <Fact icon={CalendarCheck} label="Paid on">
                  {payment.paidAt
                    ? formatOrderDate(payment.paidAt, true)
                    : "Not paid"}
                </Fact>
                <Fact icon={Hash} label="Trust Bank reference">
                  {payment.bankTranId ? (
                    <span className="select-all">{payment.bankTranId}</span>
                  ) : (
                    "None"
                  )}
                </Fact>
                {paidFrom && (
                  <Fact icon={CircleUserRound} label="Card or account">
                    {paidFrom}
                  </Fact>
                )}
                {serviceCharge > 0 && (
                  <Fact icon={ReceiptText} label="Bank service charge">
                    {formatMoney(serviceCharge, payment.currency)}
                  </Fact>
                )}
              </dl>
            </OrderSection>
            <BankResponse response={gatewayResponse} />
          </section>
          {!isBankAnswerLong && itemsCard}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-1">
          <OrderSection
            title={`Order ${order.orderNumber}`}
            icon={PiBagFill}
            iconTile={TILES.navy}
            className="@container"
            action={
              <Link
                href={`/admin/orders/${order.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                Open order
                <ExternalLink aria-hidden className="size-3.5" />
              </Link>
            }
          >
            <OrderStatusTiles order={order} />
            <dl className="mt-5 grid gap-x-4 gap-y-4 @md:grid-cols-2">
              <Fact icon={CalendarDays} label="Placed on">
                {formatOrderDate(order.createdAt, true)}
              </Fact>
              {order.cancelledAt && (
                <Fact icon={CalendarX} label="Cancelled on">
                  {formatOrderDate(order.cancelledAt, true)}
                  {order.cancelReason && (
                    <span className="block font-normal text-secondary-foreground">
                      {order.cancelReason}
                    </span>
                  )}
                </Fact>
              )}
              {order.note && (
                <Fact
                  icon={MessageSquareText}
                  label="Customer note"
                  className="@md:col-span-2"
                >
                  <span className="whitespace-pre-line">{order.note}</span>
                </Fact>
              )}
            </dl>
          </OrderSection>
          {isBankAnswerLong && itemsCard}
          <OrderSection
            title="Customer"
            icon={PiUserCircleFill}
            iconTile={TILES.green}
            className="@container"
          >
            <dl className="grid gap-x-4 gap-y-4 @md:grid-cols-2">
              {address && (
                <Fact icon={UserRound} label="Name">
                  {address.fullName}
                </Fact>
              )}
              {phone && (
                <Fact icon={Phone} label="Phone">
                  <a href={`tel:${phone}`} className="hover:text-primary">
                    {phone}
                  </a>
                </Fact>
              )}
              {address?.email && (
                <Fact icon={Mail} label="Email">
                  <a
                    href={`mailto:${address.email}`}
                    className="break-all hover:text-primary"
                  >
                    {address.email}
                  </a>
                </Fact>
              )}
              <Fact icon={CircleUserRound} label="Account">
                {order.user ? (
                  <>
                    {account}
                    {order.user.email !== address?.email && (
                      <span className="block font-normal break-all text-secondary-foreground">
                        {order.user.email}
                      </span>
                    )}
                  </>
                ) : (
                  "Ordered as a guest"
                )}
              </Fact>
              <Fact
                icon={MapPin}
                label="Delivery address"
                className="@md:col-span-2"
              >
                {address ? (
                  <>
                    {address.address}
                    <span className="block">
                      {address.city}
                      {address.postcode ? ` ${address.postcode}` : ""},{" "}
                      {address.country}
                    </span>
                  </>
                ) : (
                  "None on this order"
                )}
              </Fact>
            </dl>
          </OrderSection>
        </div>
      </div>
    </div>
  );
};

const BackToPayments = () => (
  <Link
    href="/admin/payments"
    className="group mb-4 flex h-10 w-fit items-center gap-2.5 rounded-lg border border-border bg-card pr-4 pl-1.5 text-sm font-medium text-secondary-dark shadow-xs transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
  >
    <span
      aria-hidden
      className="grid size-7 place-items-center rounded-md bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
    >
      <PiArrowLeftBold className="size-4" />
    </span>
    Back to payments
  </Link>
);

/** Each card's own colour, so an eye finds it again. */
const TILES = {
  navy: "bg-primary/10 text-primary",
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  green: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
  purple:
    "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
};

const Fact = ({
  icon: Icon,
  label,
  className,
  children,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={cn("flex min-w-0 items-start gap-3", className)}>
    <Icon
      aria-hidden
      className="mt-0.5 size-4.5 shrink-0 text-muted-foreground"
    />
    <div className="min-w-0">
      <dt className="text-[13px] leading-5 text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium break-words text-foreground">
        {children}
      </dd>
    </div>
  </div>
);

export default PaymentPreview;
