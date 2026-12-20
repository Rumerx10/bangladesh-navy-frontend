"use client";

import {
  IOrderTracking,
  ORDER_QUERY_KEYS,
} from "@/src/components/cart/types/order";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/src/components/order/OrderBadges";
import { formatOrderDate } from "@/src/components/order/orderDisplay";
import {
  OrderSection,
  OrderTrackingView,
} from "@/src/components/order/OrderParts";
import {
  compactPhone,
  isBangladeshMobile,
} from "@/src/components/order/orderPhone";
<<<<<<< HEAD
=======
import PayNowButton from "@/src/components/order/PayNowButton";
>>>>>>> 0a998ec4e61138313728a37a60482e387ad8a2ad
import { sanitizePhone } from "@/src/components/shared/FromController/ControlledPhoneField";
import { useGet } from "@/src/hooks/useGet";
import { Loader2, Package, PackageSearch } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";

type TrackQuery = { orderNumber?: string; phone?: string };

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-light px-3 text-sm placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/10 focus:outline-none";

const lookupError = (statusCode?: number) => {
  if (statusCode === 404) {
    return "No orders match those details. Check the order number and mobile number, then try again.";
  }
  if (statusCode === 429) {
    return "Too many lookups for now. Please wait a few minutes and try again.";
  }
  return "Couldn't look that up right now. Please try again.";
};

/** Order tracking without an account: by the order number from the
 *  confirmation, the mobile number the order was placed with, or both. The
 *  API answers with progress only, never names, phones or addresses. */
const TrackOrderClient = () => {
  const searchParams = useSearchParams();
  const numberFromLink = searchParams.get("number")?.trim() ?? "";
  const [orderNumber, setOrderNumber] = useState(numberFromLink);
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  // Arriving from the confirmation page looks the order up straight away.
  const [query, setQuery] = useState<TrackQuery | null>(
    numberFromLink ? { orderNumber: numberFromLink } : null
  );

  const { data, isFetching, error } = useGet<IOrderTracking[]>(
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

    if (!number && !mobile) {
      setFormError("Enter your order number, your mobile number, or both.");
      return;
    }
    if (mobile && !isBangladeshMobile(mobile)) {
      setFormError("Enter a Bangladesh mobile number, e.g. 01712345678");
      return;
    }

    setFormError(null);
    setQuery({
      ...(number && { orderNumber: number }),
      ...(mobile && { phone: mobile }),
    });
  };

  const message = formError ?? (error ? lookupError(error.statusCode) : null);

  return (
    <div className="container px-4">
      <div className="below-site-header mx-auto flex max-w-3xl flex-col gap-6 pb-16 lg:pb-24">
        <div className="space-y-2 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
            <PackageSearch size={28} />
          </div>
          <h1 className="text-heading font-bold text-foreground">
            Track an order
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter the order number from your confirmation, the mobile number you
            ordered with, or both. No account needed.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-border bg-card p-4 sm:p-5"
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div>
              <label
                htmlFor="track-number"
                className="mb-1 block text-sm font-medium text-foreground"
              >
                Order number
              </label>
              <input
                id="track-number"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. OR-1245"
                autoComplete="off"
                className={`${inputClass} uppercase placeholder:normal-case`}
              />
            </div>
            <div>
              <label
                htmlFor="track-phone"
                className="mb-1 block text-sm font-medium text-foreground"
              >
                Mobile number
              </label>
              <input
                id="track-phone"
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
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isFetching && <Loader2 size={15} className="animate-spin" />}
              Track
            </button>
          </div>
          {message && (
            <p role="alert" className="mt-3 text-sm text-red-500">
              {message}
            </p>
          )}
        </form>

        {isFetching && results.length === 0 && (
          <div className="h-48 animate-pulse rounded-xl bg-card" />
        )}

        {results.map((tracking) => (
          <OrderSection
            key={tracking.orderId}
            title={tracking.orderNumber}
            icon={Package}
            action={
              <div className="flex flex-wrap justify-end gap-1.5">
                <OrderStatusBadge status={tracking.status} />
                <PaymentStatusBadge status={tracking.paymentStatus} />
              </div>
            }
          >
<<<<<<< HEAD
            <p className="mb-5 text-xs text-muted-foreground">
              Placed {formatOrderDate(tracking.createdAt, true)}
            </p>
=======
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Placed {formatOrderDate(tracking.createdAt, true)}
              </p>
              <PayNowButton
                orderId={tracking.orderId}
                status={tracking.status}
                paymentStatus={tracking.paymentStatus}
                className="py-2"
              />
            </div>
>>>>>>> 0a998ec4e61138313728a37a60482e387ad8a2ad
            <OrderTrackingView tracking={tracking} />
          </OrderSection>
        ))}
      </div>
    </div>
  );
};

export default TrackOrderClient;
