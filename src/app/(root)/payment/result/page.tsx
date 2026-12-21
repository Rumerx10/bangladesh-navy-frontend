import { Metadata } from "next";
import { Suspense } from "react";
import PaymentResultClient, {
  PaymentResultSkeleton,
} from "./PaymentResultClient";

export const metadata: Metadata = {
  title: "Payment | Bangladesh Navy Hydrographic & Oceanographic Center",
  description: "The result of your Trust Bank payment.",
  robots: { index: false },
};

// Trust Bank sends the customer back to the API, which checks the payment
// and redirects here with ?status=&orderNumber=&tranId=. The client reads
// them with useSearchParams, which needs a Suspense boundary.
const PaymentResultPage = () => {
  return (
    <Suspense fallback={<PaymentResultSkeleton />}>
      <PaymentResultClient />
    </Suspense>
  );
};

export default PaymentResultPage;
