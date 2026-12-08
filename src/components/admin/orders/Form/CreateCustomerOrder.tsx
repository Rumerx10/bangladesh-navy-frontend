"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";

import { toAddressPayload } from "@/src/components/account/Address/Schema/addressSchema";
import { IUser } from "@/src/components/admin/Users/types";
import {
  IAdminCreateOrderPayload,
  IOrder,
  ORDER_QUERY_KEYS,
} from "@/src/components/cart/types/order";
import { compactPhone } from "@/src/components/order/orderPhone";
import { usePost } from "@/src/hooks/usePost";

import {
  customerOrderDefaults,
  customerOrderSchema,
  CustomerOrderValues,
} from "../Schema/customerOrderSchema";
import CustomerOrderForm from "./CustomerOrderForm";

/** Places an order on a customer's behalf (POST /order/admin), for someone
 *  who phoned or came in rather than ordering on the website, then opens it
 *  so staff can move it along from there. */
const CreateCustomerOrder = () => {
  const router = useRouter();
  // The linked account, kept for display; the form holds only its id.
  const [customer, setCustomer] = useState<IUser | null>(null);

  const methods = useForm<CustomerOrderValues>({
    resolver: yupResolver(customerOrderSchema),
    defaultValues: customerOrderDefaults,
  });

  const {
    mutate: placeOrder,
    isPending,
    error,
  } = usePost<IOrder>(
    "/order/admin",
    (order) => {
      toast.success(`Order ${order.orderNumber} placed`);
      router.push(`/admin/orders/${order.id}`);
    },
    [ORDER_QUERY_KEYS.admin]
  );

  const onSubmit = (values: CustomerOrderValues) => {
    const phone = compactPhone(values.phone);
    const payload: IAdminCreateOrderPayload = {
      phone,
      items: values.items.map(({ productId, quantity }) => ({
        productId,
        quantity,
      })),
      address: toAddressPayload({
        label: "",
        fullName: values.fullName,
        phone,
        address: values.address,
        city: values.city,
        postcode: values.postcode ?? "",
        country: values.country,
      }),
      ...(values.note?.trim() && { note: values.note.trim() }),
      ...(values.userId && { userId: values.userId }),
    };

    placeOrder({ data: payload });
  };

  return (
    <FormProvider {...methods}>
      <CustomerOrderForm
        customer={customer}
        onCustomerChange={setCustomer}
        onSubmit={onSubmit}
        isPending={isPending}
        error={error}
      />
    </FormProvider>
  );
};

export default CreateCustomerOrder;
