import { redirect } from "next/navigation";

// Payments now come back to /payment/result. Old links still land there,
// with their query string, as a failed payment unless they say otherwise.
const CheckoutFailPage = async ({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const item of [value ?? []].flat()) params.append(key, item);
  }
  if (!params.has("status")) params.set("status", "failed");
  redirect(`/payment/result?${params}`);
};

export default CheckoutFailPage;
