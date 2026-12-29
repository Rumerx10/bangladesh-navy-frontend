"use client";

import AddressFields from "@/src/components/account/Address/Form/AddressFields";
import { IUser } from "@/src/components/admin/Users/types";
import { formatMoney } from "@/src/components/order/orderDisplay";
import { OrderSection } from "@/src/components/order/OrderParts";
import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import ControlledPhoneField from "@/src/components/shared/FromController/ControlledPhoneField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import { ErrorType } from "@/src/components/shared/types/common";
import {
  Loader2,
  MapPin,
  MessageSquare,
  Package,
  ReceiptText,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useFormContext, useWatch } from "react-hook-form";
import { CustomerOrderValues } from "../Schema/customerOrderSchema";
import CustomerAccountField from "./CustomerAccountField";
import OrderItemsField from "./OrderItemsField";

interface CustomerOrderFormProps {
  /** The linked account, shown in the customer section. */
  customer: IUser | null;
  onCustomerChange: (customer: IUser | null) => void;
  onSubmit: (values: CustomerOrderValues) => void;
  isPending?: boolean;
  error?: ErrorType;
}

/** An order taken by phone or at the counter: who it's for, where it goes
 *  and what's on it. */
const CustomerOrderForm = ({
  customer,
  onCustomerChange,
  onSubmit,
  isPending = false,
  error,
}: CustomerOrderFormProps) => {
  const { control, handleSubmit } = useFormContext<CustomerOrderValues>();
  const lines = useWatch({ control, name: "items" });
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce(
    (sum, line) => sum + line.price * line.quantity,
    0
  );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"
    >
      <div className="flex min-w-0 flex-col gap-6">
        <OrderSection title="Customer" icon={UserRound}>
          {/* grid-cols-1, not a bare `grid`: its one auto column grows to a
              linked customer's long email and pushes the mobile field out */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="min-w-0">
              <InputLabel label="Registered customer" />
              <CustomerAccountField
                customer={customer}
                onChange={onCustomerChange}
              />
              <p className="mt-1.5 text-xs wrap-break-word text-muted-foreground">
                Optional. A linked order shows in the customer&apos;s My Orders.
              </p>
            </div>
            <div className="min-w-0">
              <InputLabel label="Mobile number" required />
              <ControlledPhoneField
                name="phone"
                placeholder="e.g. 01712345678"
                autoComplete="off"
              />
              <p className="mt-1.5 text-xs wrap-break-word text-muted-foreground">
                The delivery contact. The customer can also track the order with
                it.
              </p>
            </div>
          </div>
        </OrderSection>

        <OrderSection title="Delivery address" icon={MapPin}>
          <AddressFields omit={["phone", "label"]} autoFill={false} />
        </OrderSection>

        <OrderSection title="Items" icon={Package}>
          <OrderItemsField />
        </OrderSection>
      </div>

      <div className="flex min-w-0 flex-col gap-6 xl:sticky xl:top-28">
        <OrderSection title="Note" icon={MessageSquare}>
          <ControlledTextareaField
            name="note"
            placeholder="e.g. Ordered by phone; collecting from the office (optional)"
            maxLength={500}
          />
        </OrderSection>

        <OrderSection title="Summary" icon={ReceiptText}>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-secondary-foreground">Items</span>
              <span className="font-medium text-foreground tabular-nums">
                {itemCount}
              </span>
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-2 text-base font-bold">
              <span>Estimated total</span>
              <span className="text-primary tabular-nums">
                {formatMoney(total)}
              </span>
            </div>
          </div>

          {error && (
            <div className="mt-4">
              <ErrorMessage error={error} />
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending && <Loader2 size={16} className="animate-spin" />}
            {isPending ? "Placing order…" : "Place order"}
          </button>
          <Link
            href="/admin/orders"
            className="mt-2 flex w-full items-center justify-center rounded-lg border border-border py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-light"
          >
            Cancel
          </Link>
          <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
            Prices are taken from the catalogue when the order is placed. It
            starts as pending and unpaid, and its history notes that staff
            placed it.
          </p>
        </OrderSection>
      </div>
    </form>
  );
};

export default CustomerOrderForm;
