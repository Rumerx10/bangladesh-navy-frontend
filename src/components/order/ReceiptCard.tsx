import { ReactNode } from "react";

/* The card a customer sees around a payment: while the order is placed and
 * the tab goes to Trust Bank, and again with the result. */

/** The card with the same gap above and below: 2.5rem, or 4rem on desktop,
 *  where the header already reserves 2.5rem of it. The header's height is
 *  measured because the notice strip comes and goes. */
export const ReceiptCard = ({ children }: { children: ReactNode }) => (
  <div className="container px-4">
    <div className="mx-auto max-w-xl pt-[calc(var(--site-header-h,5.75rem)+2.5rem)] pb-10 lg:pt-[calc(var(--site-header-h,8.75rem)+1.5rem)] lg:pb-16">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {children}
      </div>
    </div>
  </div>
);

export const RECEIPT_BAND =
  "flex flex-col items-center border-b border-border px-5 py-8 text-center sm:px-10";
export const RECEIPT_TITLE = "mt-4 text-heading font-bold";
export const RECEIPT_BODY = "mt-2 text-sm leading-relaxed text-pretty";
export const RECEIPT_DETAILS = "space-y-5 p-5 sm:p-8 sm:pt-5";

export const ReceiptRow = ({
  label,
  children,
}: {
  label: ReactNode;
  children: ReactNode;
}) => (
  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-3 text-sm">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="text-[15px] font-semibold break-all text-foreground select-all">
      {children}
    </dd>
  </div>
);
