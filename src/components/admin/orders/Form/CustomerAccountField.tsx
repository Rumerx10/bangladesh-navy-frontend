"use client";

import { IUser } from "@/src/components/admin/Users/types";
import {
  compactPhone,
  isBangladeshMobile,
} from "@/src/components/order/orderPhone";
import { UserRound, UserSearch, X } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { CustomerOrderValues } from "../Schema/customerOrderSchema";
import SearchPicker from "./SearchPicker";

const fullNameOf = (user: Pick<IUser, "firstName" | "lastName">) =>
  [user.firstName, user.lastName].filter(Boolean).join(" ");

const contactOf = (user: Pick<IUser, "email" | "phone">) =>
  [user.email, user.phone].filter(Boolean).join(" · ");

/** Links the order to a registered customer, so it shows in their My Orders.
 *  Picking one fills in their name and mobile number where still empty. */
const CustomerAccountField = ({
  customer,
  onChange,
}: {
  customer: IUser | null;
  onChange: (customer: IUser | null) => void;
}) => {
  const { getValues, setValue } = useFormContext<CustomerOrderValues>();

  const link = (user: IUser) => {
    onChange(user);
    setValue("userId", user.id);
    const name = fullNameOf(user);
    if (name && !getValues("fullName").trim()) {
      setValue("fullName", name, { shouldValidate: true });
    }
    if (!getValues("phone") && isBangladeshMobile(user.phone)) {
      setValue("phone", compactPhone(user.phone ?? ""), {
        shouldValidate: true,
      });
    }
  };

  const unlink = () => {
    onChange(null);
    setValue("userId", "");
  };

  if (customer) {
    return (
      <div className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <UserRound size={16} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {fullNameOf(customer) || customer.email}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {contactOf(customer)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={unlink}
          aria-label="Unlink customer"
          title="Unlink customer"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <SearchPicker<IUser>
      endpoint="/user"
      queryKey={["order-customer-search"]}
      params={{ status: "ACTIVE" }}
      label="Find a registered customer"
      icon={UserSearch}
      searchPlaceholder="Name, email or phone"
      emptyMessage="No registered customer found"
      getKey={(user) => user.id}
      // Orders belong to customers; staff accounts can't be linked.
      include={(user) => user.role?.toUpperCase() === "USER"}
      renderItem={(user) => (
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {fullNameOf(user) || user.email}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {contactOf(user)}
          </p>
        </div>
      )}
      onSelect={link}
    />
  );
};

export default CustomerAccountField;
