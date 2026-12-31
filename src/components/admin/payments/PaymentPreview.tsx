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
import {
  CalendarCheck,
  CalendarDays,
  CalendarX,
  CircleUserRound,
  CreditCard,
  ExternalLink,
  Hash,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ReceiptText,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import {
  PiBagFill,
  PiCreditCardFill,
  PiPackageFill,
  PiUserCircleFill,
} from "react-icons/pi";
import { BackButton, CARD_TILES, Fact } from "../orders/detail/DetailParts";
import { OrderStatusTiles } from "@/src/components/order/OrderStatusTiles";
import { BankResponse, countBankFields } from "./detail/BankResponse";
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
        <BackButton href="/admin/payments">Back to payments</BackButton>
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
    return typeof value === "string" || typeof value === "number"
      ? String(value).trim() || null
      : null;
  };
  // Trust Money is paid from an account, not a card
  const trustMoneyNo = bankField("TBMM_Account");
  const isTrustMoney = payment.cardBrand === "TM" && !!trustMoneyNo;
  const paidFrom = isTrustMoney
    ? trustMoneyNo
    : (bankField("PAN") ?? trustMoneyNo);
  const isCard = payment.cardBrand === "ITCL" || payment.cardBrand === "VM";
  const paidFromLabel = isTrustMoney
    ? "Trust Money no."
    : isCard && bankField("PAN")
      ? "Card number"
      : "Card or account";
  const serviceCharge = Number(bankField("ServiceCharge") ?? 0);

  // a long bank answer fills the left column by itself; otherwise the items
  // go there too, so the two columns end near each other
  const isBankAnswerLong = countBankFields(gatewayResponse) > 8;
  const itemsCard = (
    <OrderSection
      title="Items"
      icon={PiPackageFill}
      iconTile={CARD_TILES.purple}
    >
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
        <BackButton href="/admin/payments">Back to payments</BackButton>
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
              iconTile={CARD_TILES.sky}
              className="border-0"
            >
              <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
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
                  <Fact icon={CreditCard} label={paidFromLabel}>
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
            iconTile={CARD_TILES.navy}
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
            <dl className="mt-5 grid grid-cols-1 gap-x-4 gap-y-4 @md:grid-cols-2">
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
            iconTile={CARD_TILES.green}
            className="@container"
          >
            <dl className="grid grid-cols-1 gap-x-4 gap-y-4 @md:grid-cols-2">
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

export default PaymentPreview;
