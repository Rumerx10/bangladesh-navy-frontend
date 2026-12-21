import { Metadata } from "next";
import { Suspense } from "react";
import TrackOrderClient from "./TrackOrderClient";
import { TrackOrderSkeleton } from "./TrackOrderSkeleton";

export const metadata: Metadata = {
  title: "Track an Order",
  description:
    "Follow an order with its order number and the mobile number it was placed with.",
};

// The client reads `?number=` with useSearchParams, which needs a Suspense
// boundary to keep the rest of the page statically renderable.
const TrackOrderPage = () => {
  return (
    <Suspense fallback={<TrackOrderSkeleton />}>
      <TrackOrderClient />
    </Suspense>
  );
};

export default TrackOrderPage;
