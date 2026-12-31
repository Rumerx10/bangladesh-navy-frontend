"use client";

import {
  IOrderTracking,
  ORDER_QUERY_KEYS,
} from "@/src/components/cart/types/order";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/src/components/order/OrderBadges";
import {
  formatOrderDate,
  isPaymentCancelled,
} from "@/src/components/order/orderDisplay";
import { ORDER_ICONS } from "@/src/components/order/OrderStatusTiles";
import {
  OrderSection,
  OrderTrackingView,
} from "@/src/components/order/OrderParts";
import {
  compactPhone,
  isBangladeshMobile,
} from "@/src/components/order/orderPhone";
import PayNowButton from "@/src/components/order/PayNowButton";
import { sanitizePhone } from "@/src/components/shared/FromController/ControlledPhoneField";
import { useGet } from "@/src/hooks/useGet";
import { useSearchParams } from "next/navigation";
import { FormEvent, useRef, useState } from "react";
import { PiMagnifyingGlassBold, PiPackageFill } from "react-icons/pi";
import {
  LABEL,
  OrderSkeleton,
  PLACED_ROW,
  RequiredMark,
  TrackOrderLayout,
} from "./TrackOrderSkeleton";

type TrackQuery = { orderNumber: string; phone: string };
type FormError = { field: "number" | "phone"; message: string };

const inputClass =
  "h-12 w-full min-w-0 rounded-lg border border-border bg-light px-3.5 text-[15px] text-ellipsis placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/10 focus:outline-none aria-invalid:border-red-500";

const BADGE = "px-3 py-1 text-[13px] leading-5";

const lookupError = (statusCode?: number) => {
  if (statusCode === 404) {
    return "No orders match those details. Check the order number and mobile number, then try again.";
  }
  if (statusCode === 429) {
    return "Too many lookups for now. Please wait a few minutes and try again.";
  }
  return "Couldn't look that up right now. Please try again.";
};

const checkForm = (number: string, mobile: string): FormError | null => {
  if (!number) {
    return {
      field: "number",
      message: mobile
        ? "Enter your order number, e.g. OR-1245."
        : "Enter your order number and your mobile number.",
    };
  }
  if (!mobile) {
    return {
      field: "phone",
      message: "Enter the mobile number you ordered with.",
    };
  }
  if (!isBangladeshMobile(mobile)) {
    return {
      field: "phone",
      message: "Enter a Bangladesh mobile number, e.g. 01712345678.",
    };
  }
  return null;
};

/** Order tracking without an account: the order number from the confirmation
 *  and the mobile number the order was placed with, which must belong
 *  together. The API answers with progress only, never names, phones or
 *  addresses. */
const TrackOrderClient = () => {
  const searchParams = useSearchParams();
  const numberFromLink = searchParams.get("number")?.trim() ?? "";
  const [orderNumber, setOrderNumber] = useState(numberFromLink);
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState<FormError | null>(null);
  const [query, setQuery] = useState<TrackQuery | null>(null);
  const numberInput = useRef<HTMLInputElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);

  const { data, isFetching, error, refetch } = useGet<IOrderTracking[]>(
    "/order/track",
    ORDER_QUERY_KEYS.track,
    query ?? undefined,
    { enabled: !!query }
  );
  const results = query && Array.isArray(data?.data) ? data.data : [];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const number = orderNumber.trim();
    const mobile = compactPhone(phone.trim());

    const invalid = checkForm(number, mobile);
    setFormError(invalid);
    if (invalid) {
      (invalid.field === "number" ? numberInput : phoneInput).current?.focus();
      return;
    }

    // The same details again don't change the query, so ask for them anew.
    if (query?.orderNumber === number && query.phone === mobile) {
      refetch();
      return;
    }
    setQuery({ orderNumber: number, phone: mobile });
  };

  const message =
    formError?.message ?? (error ? lookupError(error.statusCode) : null);

  return (
    <TrackOrderLayout
      form={
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
            <div>
              <label htmlFor="track-number" className={LABEL}>
                Order number <RequiredMark />
              </label>
              <input
                ref={numberInput}
                id="track-number"
                required
                aria-invalid={formError?.field === "number"}
                aria-describedby={message ? "track-error" : undefined}
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. OR-1245"
                autoComplete="off"
                className={`${inputClass} uppercase placeholder:normal-case`}
              />
            </div>
            <div>
              <label htmlFor="track-phone" className={LABEL}>
                Mobile number <RequiredMark />
              </label>
              <input
                ref={phoneInput}
                id="track-phone"
                required
                // a link from the confirmation has filled in the order number
                autoFocus={!!numberFromLink}
                aria-invalid={formError?.field === "phone"}
                aria-describedby={message ? "track-error" : undefined}
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(sanitizePhone(e.target.value))}
                placeholder="e.g. 01712345678"
                autoComplete="tel"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <PiMagnifyingGlassBold aria-hidden size={18} />
              Track
            </button>
          </div>
          {message && (
            <p
              id="track-error"
              role="alert"
              className="mt-3 text-[15px] text-red-500"
            >
              {message}
            </p>
          )}
        </form>
      }
    >
      {isFetching && results.length === 0 && <OrderSkeleton />}

      {results.map((tracking) => (
        <OrderSection
          key={tracking.orderId}
          title={
            <span className="min-[360px]:whitespace-nowrap">
              {tracking.orderNumber}
            </span>
          }
          icon={PiPackageFill}
          iconTile="bg-primary/10 text-primary"
          isLarge
          action={
            <div className="flex flex-wrap justify-end gap-1.5">
              <OrderStatusBadge status={tracking.status} className={BADGE} />
              {!isPaymentCancelled(tracking) && (
                <PaymentStatusBadge order={tracking} className={BADGE} />
              )}
            </div>
          }
        >
          <div className={PLACED_ROW}>
            <p>Placed {formatOrderDate(tracking.createdAt, true)}</p>
            <PayNowButton
              orderId={tracking.orderId}
              status={tracking.status}
              paymentStatus={tracking.paymentStatus}
              className="py-2"
            />
          </div>
          <OrderTrackingView
            tracking={tracking}
            stepIcons={ORDER_ICONS}
            isLarge
          />
        </OrderSection>
      ))}
    </TrackOrderLayout>
  );
};

export default TrackOrderClient;
