import { IOrder } from "@/src/components/cart/types/order";
import { isSamePhone } from "@/src/components/order/orderPhone";
import {
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Smartphone,
  UserRound,
} from "lucide-react";
import { Fact } from "./DetailParts";

/** Who the order is for and where it goes. Goes inside an `@container`. */
export const OrderCustomer = ({ order }: { order: IOrder }) => {
  const address = order.shippingAddress;
  const phone = address?.phone ?? order.phone;

  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-5 @md:grid-cols-2">
      {address && (
        <Fact icon={UserRound} label="Name">
          {address.fullName}
        </Fact>
      )}
      <Fact icon={Phone} label="Phone">
        <a href={`tel:${phone}`} className="hover:text-primary">
          {phone}
        </a>
      </Fact>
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
      {/* The order was placed, and is tracked, with this number */}
      {!isSamePhone(order.phone, phone) && (
        <Fact icon={Smartphone} label="Phone used to order">
          <a href={`tel:${order.phone}`} className="hover:text-primary">
            {order.phone}
          </a>
        </Fact>
      )}
      <Fact icon={MapPin} label="Delivery address">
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
  );
};
