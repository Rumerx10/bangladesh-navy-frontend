import PaymentPreview from "@/src/components/admin/payments/PaymentPreview";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment Details",
  description: "One payment, the order it was for and Trust Bank's answer.",
};

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <PaymentPreview id={id} />;
};

export default page;
