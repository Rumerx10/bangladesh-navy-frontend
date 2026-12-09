import { Metadata } from "next";
import { Suspense } from "react";
import TrackOrderClient from "./TrackOrderClient";

export const metadata: Metadata = {
  title: "Track an Order",
  description:
    "Follow an order with its order number or the mobile number it was placed with.",
};

// The client reads `?number=` with useSearchParams, which needs a Suspense
// boundary to keep the rest of the page statically renderable.
const TrackOrderPage = () => {
  return (
    <Suspense>
      <TrackOrderClient />
    </Suspense>
  );
};

export default TrackOrderPage;
