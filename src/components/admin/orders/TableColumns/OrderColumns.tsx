import { IOrder, PaymentStatus } from "@/src/components/cart/types/order";
import { tableBadge } from "@/src/components/order/OrderBadges";
import {
  formatMoney,
  formatOrderDate,
  itemCountLabel,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  isPaymentCancelled,
  paymentStatusLabel,
  paymentStatusStyle,
} from "@/src/components/order/orderDisplay";
import { ColumnDef } from "@/src/components/ui/data-table";
import { cn } from "@/src/lib/utils";
import { Eye } from "lucide-react";
import Link from "next/link";

const GetOrderColumns = (): ColumnDef<IOrder>[] => [
  {
    header: "Order",
    width: 190,
    accessorKey: "orderNumber",
    cell: (_value, row) => (
      <div className="leading-5">
        <Link
          href={`/admin/orders/${row.id}`}
          className="font-medium text-secondary-dark hover:text-primary hover:underline"
        >
          {row.orderNumber}
        </Link>
        <p className="text-[13px] text-muted-foreground">
          {formatOrderDate(row.createdAt, true)}
        </p>
      </div>
    ),
  },
  {
    header: "Customer",
    width: 200,
    accessorKey: "shippingAddress",
    cell: (_value, row) => (
      <div className="leading-5">
        <p className="flex items-center gap-2 text-foreground">
          <span className="truncate">
            {row.shippingAddress?.fullName ?? "No name given"}
          </span>
          {/* No account: a guest checkout, or staff ordering for someone */}
          {!row.userId && (
            <span className="shrink-0 rounded bg-light-dark px-1.5 text-xs font-medium text-secondary-foreground">
              Guest
            </span>
          )}
        </p>
        <p className="truncate text-[13px] text-muted-foreground">
          {row.shippingAddress?.phone ?? row.phone}
        </p>
      </div>
    ),
  },
  {
    header: "Items",
    width: 90,
    accessorKey: "items",
    cell: (_value, row) => itemCountLabel(row),
  },
  {
    header: "Payment",
    width: 130,
    accessorKey: "paymentStatus",
    cell: (_value, row) => (
      <span className={cn(tableBadge, paymentStatusStyle(row))}>
        {/* the column already says it is about the payment */}
        {row.paymentStatus === PaymentStatus.FAILED && !isPaymentCancelled(row)
          ? "Failed"
          : paymentStatusLabel(row)}
      </span>
    ),
  },
  {
    header: "Status",
    width: 130,
    accessorKey: "status",
    cell: (_value, row) => (
      <span className={cn(tableBadge, ORDER_STATUS_STYLES[row.status])}>
        {ORDER_STATUS_LABELS[row.status] ?? row.status}
      </span>
    ),
  },
  {
    header: "Total",
    width: 130,
    accessorKey: "totalAmount",
    align: "right",
    cell: (_value, row) => (
      <span className="text-[15px] font-semibold text-foreground tabular-nums">
        {formatMoney(row.totalAmount, row.currency)}
      </span>
    ),
  },
  {
    header: "Details",
    width: 90,
    accessorKey: "id",
    align: "right",
    cell: (_value, row) => (
      <Link
        href={`/admin/orders/${row.id}`}
        aria-label={`Open order ${row.orderNumber}`}
        className="-mr-2 inline-flex size-9 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-light-dark hover:text-primary"
      >
        <Eye className="size-4.5" />
      </Link>
    ),
  },
];

export default GetOrderColumns;
