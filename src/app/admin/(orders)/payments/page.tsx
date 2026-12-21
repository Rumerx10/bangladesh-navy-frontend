import PaymentManagement from "@/src/components/admin/payments/PaymentManagement";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payments",
  description: "Sales totals and every Trust Bank payment attempt.",
};

const page = () => {
  return <PaymentManagement />;
};

export default page;
