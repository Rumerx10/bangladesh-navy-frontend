import { Metadata } from "next";
import PaymentMethodsClient from "./PaymentMethodsClient";

export const metadata: Metadata = {
  title:
    "Payment Methods | Bangladesh Navy Hydrographic & Oceanographic Center",
  description:
    "How to pay for your orders, and what your recent orders were paid with.",
};

const PaymentMethodsPage = () => {
  return <PaymentMethodsClient />;
};

export default PaymentMethodsPage;
