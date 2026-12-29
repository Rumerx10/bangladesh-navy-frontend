import { formatOrderDate } from "@/src/components/order/orderDisplay";
import { ChevronDown, Landmark } from "lucide-react";
import { IGatewayResponse } from "../types";

/** The bank's field names in words. One it adds later shows as it came. */
const FIELD_LABELS: Record<string, string> = {
  PAN: "Card or account",
  Name: "Customer name",
  RefID: "Bank reference",
  refid: "Bank reference",
  EMI_No: "EMI number",
  Status: "Status code",
  status: "Status",
  StatusText: "Status",
  OrderID: "TXN no.",
  orderid: "TXN no.",
  MarchentID: "Merchant ID",
  MerchantID: "Merchant ID",
  PaymentType: "Payment type",
  Amount: "Amount",
  amount: "Amount",
  TotalAmount: "Total amount",
  TBMM_Account: "Trust Money no.",
  OrderDateTime: "Started at",
  PaymentDateTime: "Paid at",
  PayWithCharge: "Pay with charge",
  ServiceCharge: "Service charge",
  InterestAmount: "Interest",
  bank: "Bank",
};

const filled = (fields?: Record<string, unknown>) =>
  Object.entries(fields ?? {}).filter(
    ([, value]) => value !== null && value !== undefined && value !== ""
  );

/** How much the bank has sent: all of 20 fields for a paid attempt, a few or
 *  none for others. */
export const countBankFields = (response: IGatewayResponse | null) =>
  filled(response?.verify).length + filled(response?.callback).length;

/** Everything Trust Bank sent, for matching a payment against the bank's own
 *  records: open to start with, and foldable. Values are left exactly as the
 *  bank wrote them. */
export const BankResponse = ({
  response,
}: {
  response: IGatewayResponse | null;
}) => {
  const groups = [
    { title: "When we asked the bank", fields: filled(response?.verify) },
    {
      title: "When the customer came back",
      fields: filled(response?.callback),
    },
  ].filter(({ fields }) => fields.length > 0);

  const checked = (
    <>
      <Landmark aria-hidden className="size-4.5 shrink-0 text-primary" />
      {/* basis-56: the toggle wraps below rather than squeezing this; min-w-0
          lets it shrink on a phone instead of pushing out */}
      <span className="min-w-0 grow basis-56 text-secondary-foreground">
        {response?.checkedAt
          ? `Checked with Trust Bank on ${formatOrderDate(response.checkedAt, true)}`
          : "Trust Bank hasn't been asked about this payment yet"}
      </span>
    </>
  );

  if (groups.length === 0) {
    return (
      <p className="flex items-center gap-3 border-t border-border px-4 py-3.5 text-sm sm:px-5">
        {checked}
      </p>
    );
  }

  return (
    <details open className="group @container border-t border-border">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-b-xl px-4 py-3.5 text-sm outline-none group-open:rounded-none hover:bg-light focus-visible:ring-[3px] focus-visible:ring-primary/30 sm:px-5 [&::-webkit-details-marker]:hidden">
        {checked}
        <span className="flex items-center gap-1 font-medium text-primary">
          <span className="group-open:hidden">Show bank details</span>
          <span className="hidden group-open:inline">Hide bank details</span>
          <ChevronDown
            aria-hidden
            className="size-4 transition-transform group-open:rotate-180"
          />
        </span>
      </summary>
      <div className="space-y-5 rounded-b-xl border-t border-border bg-light/60 px-4 py-4 sm:px-5">
        {groups.map(({ title, fields }) => (
          <div key={title}>
            <h3 className="text-sm font-semibold text-secondary-dark">
              {title}
            </h3>
            <dl className="mt-1 grid grid-cols-1 gap-x-6 text-[13px] @lg:grid-cols-2">
              {fields.map(([name, value]) => (
                <div
                  key={name}
                  className="flex min-w-0 justify-between gap-4 border-b border-border py-2.5"
                >
                  {/* a field name the bank adds later shows as it came, so it
                      may be long and unbroken */}
                  <dt className="max-w-1/2 shrink-0 wrap-anywhere text-muted-foreground">
                    {FIELD_LABELS[name] ?? name}
                  </dt>
                  <dd className="min-w-0 text-right font-medium break-all text-foreground">
                    {typeof value === "object"
                      ? JSON.stringify(value)
                      : String(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </details>
  );
};
