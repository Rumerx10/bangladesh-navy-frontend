import { Ghost, GhostLine } from "@/src/components/shared/Ghost";
import InputLabel from "@/src/components/shared/InputLabel";
import { Skeleton } from "@/src/components/ui/skeleton";
import { cn } from "@/src/lib/utils";
import { MapPin, MessageSquare, ShoppingBag, Smartphone } from "lucide-react";

import CheckoutPanel from "../Form/CheckoutPanel";

/** A customer's saved addresses while they load. */
export const AddressOptionsSkeleton = () => (
  <div className="grid gap-3 sm:grid-cols-2">
    <p role="status" className="sr-only">
      Loading your addresses…
    </p>
    <div
      aria-hidden
      className="flex items-start gap-3 rounded-lg border-2 border-border bg-background p-4"
    >
      <Skeleton className="mt-0.5 size-4 shrink-0 rounded-full" />
      <div className="min-w-0 text-sm">
        <p className="font-semibold">
          <GhostLine>Full name here</GhostLine>
        </p>
        <p className="mt-1">
          <GhostLine>+8801712345678</GhostLine>
        </p>
        <p>
          <GhostLine>House 12, Road 5, Dhaka</GhostLine>
        </p>
      </div>
    </div>
    <div
      aria-hidden
      className="flex items-center gap-3 rounded-lg border-2 border-border bg-background p-4"
    >
      <Skeleton className="size-4 shrink-0 rounded-full" />
      <p className="text-sm font-semibold">
        <GhostLine>Use a new address</GhostLine>
      </p>
    </div>
  </div>
);

const FieldSkeleton = ({
  label,
  required,
  isLong,
  className,
}: {
  label?: string;
  required?: boolean;
  isLong?: boolean;
  className?: string;
}) => (
  <div className={className}>
    <InputLabel label={label} required={required} />
    <Skeleton className={isLong ? "h-40" : "h-11"} />
    {/* the character count under a long field */}
    {isLong && <div className="mt-1 h-4" />}
  </div>
);

/** The checkout page while the cart is read from the browser's storage. */
const CheckoutSkeleton = ({ isGuest }: { isGuest: boolean }) => (
  <div className="container px-4">
    <p role="status" className="sr-only">
      Loading your cart…
    </p>
    <div aria-hidden className="below-site-header pb-20 lg:pb-16">
      <p className="mb-4 text-heading font-bold text-foreground sm:mb-6">
        Checkout
      </p>

      {isGuest && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            <Ghost>
              Checking out as a guest. Log in to use your saved addresses and
              keep this order in My Orders.
            </Ghost>
          </p>
          <Skeleton className="h-9 shrink-0 rounded-lg sm:w-24" />
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_400px] lg:gap-8">
        <div className="flex flex-col gap-6">
          <CheckoutPanel title="Contact" icon={Smartphone}>
            <FieldSkeleton label="Mobile number" required />
            <p className="mt-2 text-xs">
              <Ghost>
                We&apos;ll call this number about delivery. You can also track
                the order with it.
              </Ghost>
            </p>
          </CheckoutPanel>

          <CheckoutPanel title="Delivery address" icon={MapPin}>
            {isGuest ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FieldSkeleton
                  label="Full name"
                  required
                  className="sm:col-span-2"
                />
                <FieldSkeleton
                  label="Address"
                  required
                  isLong
                  className="sm:col-span-2"
                />
                <FieldSkeleton label="City" required />
                <FieldSkeleton label="Postcode" />
                <FieldSkeleton label="Country" required />
              </div>
            ) : (
              <AddressOptionsSkeleton />
            )}
          </CheckoutPanel>

          <CheckoutPanel title="Order note" icon={MessageSquare}>
            <FieldSkeleton isLong />
          </CheckoutPanel>
        </div>

        <div className="lg:sticky lg:top-40">
          <CheckoutPanel title="Order summary" icon={ShoppingBag}>
            <div className="flex flex-col gap-3">
              {["Approaches to Chattogram", "Passur River"].map((name) => (
                <div key={name} className="flex items-center gap-3">
                  <Skeleton className="size-12 shrink-0 rounded-lg sm:size-14" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium sm:text-sm">
                      <GhostLine>{name}</GhostLine>
                    </p>
                    <p className="text-xs">
                      <GhostLine>1 × ৳1,500</GhostLine>
                    </p>
                  </div>
                  <span className="text-xs font-semibold sm:text-sm">
                    <GhostLine>৳1,500</GhostLine>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-4">
              {[
                "text-sm",
                "border-t border-border pt-2.5 text-base sm:text-lg",
              ].map((row, index) => (
                <div
                  key={row}
                  className={cn("flex justify-between font-bold", row)}
                >
                  <GhostLine>{index ? "Total" : "Subtotal"}</GhostLine>
                  <GhostLine>৳3,000</GhostLine>
                </div>
              ))}
            </div>
            <Skeleton className="mt-4 h-11 rounded-lg" />
            <p className="mt-3 text-center text-xs leading-relaxed">
              <Ghost>
                Final prices are taken from the catalogue when the order is
                placed. You&apos;ll then pay on Trust Bank&apos;s secure page;
                you can follow each step{" "}
                {isGuest
                  ? "with your order number or mobile number."
                  : "from My Orders."}
              </Ghost>
            </p>
          </CheckoutPanel>
        </div>
      </div>
    </div>
  </div>
);

export default CheckoutSkeleton;
