import { shownAttemptStatus } from "@/src/components/order/orderDisplay";
import { ATTEMPT_STATUS_LABELS, paymentMethodLabel } from "../paymentDisplay";
import { IPaymentFilters, ITransaction } from "../types";
import {
  fetchTransactions,
  formatReportDate,
  reportFileName,
} from "./paymentReport";

const COLUMNS: [string, (row: ITransaction) => string | number | null][] = [
  ["Transaction", (row) => row.tranId],
  ["Started", (row) => formatReportDate(row.createdAt, true)],
  ["Paid", (row) => row.paidAt && formatReportDate(row.paidAt, true)],
  ["Order", (row) => row.order.orderNumber],
  ["Customer", (row) => row.order.shippingAddress?.fullName ?? null],
  ["Phone", (row) => row.order.shippingAddress?.phone ?? row.order.phone],
  ["Email", (row) => row.order.shippingAddress?.email ?? null],
  ["Method", (row) => paymentMethodLabel(row)],
  [
    "Status",
    (row) =>
      ATTEMPT_STATUS_LABELS[shownAttemptStatus(row.status, row.order.status)] ??
      row.status,
  ],
  ["Trust Bank reference", (row) => row.bankTranId],
  ["Amount", (row) => row.amount],
  ["Currency", (row) => row.currency],
];

const toCell = (value: string | number | null) => {
  if (value === null || typeof value === "number") return String(value ?? "");
  let text = value;
  if (/^\+?\d+$/.test(text)) {
    // Excel would drop a phone's leading 0 and round a long reference
    text = `="${text}"`;
  } else if (/^[=+\-@\t\r]/.test(text)) {
    // customers type their own names; Excel must not run one as a formula
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
};

/** Saves the payments the filters match as a sheet Excel opens. */
export const downloadPaymentCsv = async (filters: IPaymentFilters) => {
  const rows = await fetchTransactions(filters);
  const lines = [
    COLUMNS.map(([header]) => toCell(header)),
    ...rows.map((row) => COLUMNS.map(([, value]) => toCell(value(row)))),
  ].map((cells) => cells.join(","));

  // the leading mark tells Excel the file is UTF-8, for names in Bangla
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = reportFileName(filters, "csv");
  link.click();
  // the browser may still be reading it when click() returns
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};
