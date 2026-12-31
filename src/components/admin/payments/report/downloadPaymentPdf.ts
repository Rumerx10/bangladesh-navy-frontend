import { PaymentAttemptStatus } from "@/src/components/cart/types/order";
import { shownAttemptStatus } from "@/src/components/order/orderDisplay";
import { siteConfig } from "@/src/config/siteConfig";
import type { jsPDF } from "jspdf";
import type { RowInput } from "jspdf-autotable";
import { ATTEMPT_STATUS_LABELS, paymentMethodLabel } from "../paymentDisplay";
import { sumBuckets } from "../paymentTotals";
import { IPaymentFilters } from "../types";
import {
  fetchTransactions,
  filterLabels,
  formatReportDate,
  periodLabel,
  reportFileName,
} from "./paymentReport";

type Rgb = [number, number, number];

const TITLE = "Transaction report";
const MARGIN = 36;
/** Where the header repeated on every page stops. */
const HEADER_END = 76;
const NAVY: Rgb = [0, 63, 113];
const INK: Rgb = [30, 34, 42];
const MUTED: Rgb = [95, 104, 117];
const LINE: Rgb = [220, 225, 232];
const PALE: Rgb = [243, 246, 249];

const STATUS_INK: Record<PaymentAttemptStatus, Rgb> = {
  SUCCESS: [21, 128, 61],
  PENDING: [161, 98, 7],
  FAILED: [185, 28, 28],
  CANCELLED: MUTED,
  REFUNDED: [126, 34, 206],
};

const formatAmount = (amount: number) =>
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatCount = (count: number) => count.toLocaleString("en-US");

/* ── Text the PDF fonts can't draw ──
   They hold Latin letters only, and a name in Bangla needs its letters joined
   and reordered. The browser can do that, so such text goes in as a picture. */

const needsPicture = (text: string) => /[^\x20-\x7e\xa0-\xff]/.test(text);

const drawTextPicture = (
  doc: jsPDF,
  text: string,
  {
    x,
    middle,
    size,
    color,
    maxWidth,
  }: {
    x: number;
    middle: number;
    size: number;
    color: Rgb;
    maxWidth: number;
  }
) => {
  const scale = 4;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;
  const font = `${size * scale}px sans-serif`;
  context.font = font;
  canvas.width = Math.ceil(context.measureText(text).width) + scale;
  canvas.height = Math.ceil(size * 1.7 * scale);
  // resizing a canvas resets it
  context.font = font;
  context.fillStyle = `rgb(${color.join(",")})`;
  context.textBaseline = "middle";
  context.fillText(text, 0, canvas.height / 2);

  const width = canvas.width / scale;
  const fit = Math.min(1, maxWidth / width);
  const height = (canvas.height / scale) * fit;
  doc.addImage(
    canvas.toDataURL("image/png"),
    "PNG",
    x,
    middle - height / 2,
    width * fit,
    height
  );
};

/** The crest at the size it is printed; the report does without if it fails. */
const loadLogo = async () => {
  try {
    const image = new Image();
    image.src = "/logo.png";
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 200;
    canvas.getContext("2d")?.drawImage(image, 0, 0, 200, 200);
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
};

/** Saves the payments the filters match as an A4 report. jsPDF is loaded on
 *  demand so it stays out of the page bundle until someone asks for one. */
export const downloadPaymentPdf = async (filters: IPaymentFilters) => {
  const [{ jsPDF }, { default: autoTable }, transactions, logo] =
    await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
      fetchTransactions(filters),
      loadLogo(),
    ]);

  const doc = new jsPDF({
    unit: "pt",
    format: "a4",
    orientation: "landscape",
    compress: true,
  });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const filterText = filterLabels(filters).join(", ");
  const tableTop = HEADER_END + (filterText ? 30 : 14);

  const total = sumBuckets(
    transactions.map(({ amount }) => ({ count: 1, amount }))
  );
  const paid = sumBuckets(
    transactions
      .filter(({ status }) => status === "SUCCESS")
      .map(({ amount }) => ({ count: 1, amount }))
  );
  const footRow = (label: string, amount: number): RowInput => [
    { content: label, colSpan: 9 },
    formatAmount(amount),
  ];

  const CUSTOMER = 4;
  const STATUS = 7;
  const AMOUNT = 9;
  autoTable(doc, {
    startY: tableTop,
    margin: { left: MARGIN, right: MARGIN, top: tableTop, bottom: 40 },
    theme: "plain",
    styles: {
      fontSize: 8,
      cellPadding: { vertical: 4.5, horizontal: 5 },
      textColor: INK,
      lineColor: LINE,
      lineWidth: { bottom: 0.5 },
      valign: "middle",
    },
    headStyles: { fillColor: PALE, textColor: MUTED, fontStyle: "bold" },
    footStyles: { fontStyle: "bold", textColor: NAVY },
    head: [
      [
        "No.",
        "Started",
        "Transaction",
        "Order",
        "Customer",
        "Phone",
        "Method",
        "Status",
        "Bank reference",
        `Amount (${transactions[0]?.currency ?? siteConfig.currency})`,
      ],
    ],
    body: transactions.length
      ? transactions.map((row, index) => [
          index + 1,
          formatReportDate(row.createdAt, true),
          row.tranId,
          row.order.orderNumber,
          row.order.shippingAddress?.fullName ?? "",
          row.order.shippingAddress?.phone ?? row.order.phone ?? "",
          paymentMethodLabel(row) ?? "Not chosen",
          ATTEMPT_STATUS_LABELS[
            shownAttemptStatus(row.status, row.order.status)
          ] ?? row.status,
          row.bankTranId ?? "",
          formatAmount(row.amount),
        ])
      : [[{ content: "No payments match.", colSpan: 10 }]],
    foot: transactions.length
      ? [
          footRow(
            `Total of ${formatCount(total.count)} ${total.count === 1 ? "transaction" : "transactions"}`,
            total.amount
          ),
          // attempts that failed bring in nothing, so say what did
          ...(paid.count < total.count
            ? [footRow(`Paid (${formatCount(paid.count)})`, paid.amount)]
            : []),
        ]
      : undefined,
    showFoot: "lastPage",
    rowPageBreak: "avoid",
    columnStyles: {
      0: { cellWidth: 28, textColor: MUTED },
      1: { cellWidth: 92 },
      2: { cellWidth: 112 },
      3: { cellWidth: 48 },
      [CUSTOMER]: { cellWidth: 124 },
      5: { cellWidth: 72 },
      6: { cellWidth: 82 },
      [STATUS]: { cellWidth: 52, fontStyle: "bold" },
      8: { cellWidth: 80 },
      [AMOUNT]: { cellWidth: "auto" },
    },
    didParseCell: ({ section, column, cell, row }) => {
      if (column.index === AMOUNT) cell.styles.halign = "right";
      if (section !== "body" || !transactions[row.index]) return;
      if (column.index === STATUS) {
        const { status, order } = transactions[row.index];
        cell.styles.textColor =
          STATUS_INK[shownAttemptStatus(status, order.status)];
      }
      if (column.index === CUSTOMER && needsPicture(String(cell.raw))) {
        cell.text = [""];
      }
    },
    didDrawCell: ({ section, column, cell }) => {
      const text = String(cell.raw);
      if (
        section === "body" &&
        column.index === CUSTOMER &&
        needsPicture(text)
      ) {
        drawTextPicture(doc, text, {
          x: cell.x + 5,
          middle: cell.y + cell.height / 2,
          size: 8.5,
          color: INK,
          maxWidth: cell.width - 10,
        });
      }
    },
  });

  // ── Every page: whose report it is and what it covers, so a page still
  // makes sense apart from the rest. Last, once the page count is known. ──
  const period = periodLabel(filters);
  const generated = `Generated ${formatReportDate(new Date(), true)}`;
  const right = pageWidth - MARGIN;
  const textX = logo ? MARGIN + 54 : MARGIN;
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    // the alias stores the crest once however many pages show it
    if (logo) doc.addImage(logo, "PNG", MARGIN, 24, 44, 44, "crest");
    doc
      .setFont("helvetica", "bold")
      .setFontSize(18)
      .setTextColor(...NAVY);
    doc.text(TITLE, textX, 44);
    doc.setFontSize(11).setTextColor(...INK);
    doc.text(period, right, 44, { align: "right" });
    doc
      .setFont("helvetica", "normal")
      .setFontSize(9)
      .setTextColor(...MUTED);
    doc.text(`${siteConfig.name} ${siteConfig.description}`, textX, 60);
    doc.text(generated, right, 60, { align: "right" });
    doc.setDrawColor(...NAVY).setLineWidth(1);
    doc.line(MARGIN, HEADER_END, right, HEADER_END);

    if (needsPicture(filterText)) {
      drawTextPicture(doc, filterText, {
        x: MARGIN,
        middle: HEADER_END + 15,
        size: 9,
        color: MUTED,
        maxWidth: right - MARGIN,
      });
    } else if (filterText) {
      doc.text(filterText, MARGIN, HEADER_END + 18);
    }

    doc.setFontSize(8);
    doc.text(`Page ${page} of ${pageCount}`, right, pageHeight - 20, {
      align: "right",
    });
  }

  doc.save(reportFileName(filters, "pdf"));
};
