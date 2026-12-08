import * as Yup from "yup";

import {
  addressFields,
  EMPTY_ADDRESS,
} from "@/src/components/account/Address/Schema/addressSchema";
import { MAX_ORDER_ITEM_QUANTITY } from "@/src/components/cart/types/order";
import { orderPhoneField } from "@/src/components/order/orderPhone";

/** One product on the order. Only the id and quantity are sent; the name,
 *  code, price and image are for the form, as the API prices the order from
 *  the catalogue. */
const orderLine = Yup.object({
  productId: Yup.string().required(),
  quantity: Yup.number()
    .typeError("Enter a quantity")
    .integer("Use a whole number")
    .min(1, "At least 1")
    .max(MAX_ORDER_ITEM_QUANTITY, `At most ${MAX_ORDER_ITEM_QUANTITY}`)
    .required("Enter a quantity"),
  name: Yup.string().required(),
  chartCode: Yup.string().nullable().defined(),
  price: Yup.number().required(),
  image: Yup.string().nullable().defined(),
});

/** An order staff place for a customer who phoned or walked in. The address
 *  is kept on the order only and takes its phone from the mobile number;
 *  `userId` ("" when none) links a registered customer. */
export const customerOrderSchema = Yup.object({
  userId: Yup.string().defined(),
  phone: orderPhoneField,
  fullName: addressFields.fullName,
  address: addressFields.address,
  city: addressFields.city,
  postcode: addressFields.postcode,
  country: addressFields.country,
  items: Yup.array(orderLine).min(1, "Add at least one product").required(),
  note: Yup.string()
    .trim()
    .max(500, "Keep the note under 500 characters")
    .optional(),
});

export type CustomerOrderValues = Yup.InferType<typeof customerOrderSchema>;
export type CustomerOrderLine = CustomerOrderValues["items"][number];

export const customerOrderDefaults: CustomerOrderValues = {
  userId: "",
  phone: "",
  fullName: "",
  address: "",
  city: "",
  postcode: "",
  country: EMPTY_ADDRESS.country,
  items: [],
  note: "",
};
