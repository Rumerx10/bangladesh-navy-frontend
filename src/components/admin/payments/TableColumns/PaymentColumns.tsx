import {
  formatMoney,
  formatOrderDate,
} from "@/src/components/order/orderDisplay";
import { ColumnDef } from "@/src/components/ui/data-table";
import { Eye } from "lucide-react";
import Link from "next/link";
import { AttemptStatusBadge, paymentMethodLabel } from "../paymentDisplay";
import { ITransaction } from "../types";

const GetPaymentColumns = (): ColumnDef<ITransaction>[] => [
  {
    header: "Transaction",
    accessorKey: "tranId",
    cell: (_value, row) => (
      <div className="leading-5">
        <Link
          href={`/admin/payments/${row.id}`}
          className="font-medium text-secondary-dark hover:text-primary hover:underline"
        >
          {row.tranId}
        </Link>
        <p className="text-[13px] text-muted-foreground">
          {formatOrderDate(row.createdAt, true)}
        </p>
      </div>
    ),
  },
  {
    header: "Customer",
    accessorKey: "order",
    cell: (_value, row) => (
      <div className="leading-5 max-[1400px]:max-w-42">
        <p className="truncate text-foreground">
          {row.order.shippingAddress?.fullName ?? "No name given"}
        </p>
        <p className="truncate text-[13px] text-muted-foreground">
          {row.order.shippingAddress?.phone ?? row.order.phone}
        </p>
      </div>
    ),
  },
  {
    header: "Order",
    accessorKey: "orderId",
    cell: (_value, row) => (
      <Link
        href={`/admin/orders/${row.orderId}`}
        className="text-foreground hover:text-primary hover:underline"
      >
        {row.order.orderNumber}
      </Link>
    ),
  },
  {
    header: "Method",
    accessorKey: "cardBrand",
    cell: (_value, row) =>
      paymentMethodLabel(row) ?? (
        <span className="text-muted-foreground">Not chosen</span>
      ),
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: (_value, row) => <AttemptStatusBadge status={row.status} />,
  },
  {
    header: "Amount",
    accessorKey: "amount",
    align: "right",
    cell: (_value, row) => (
      <span className="text-[15px] font-semibold text-foreground tabular-nums">
        {formatMoney(row.amount, row.currency)}
      </span>
    ),
  },
  {
    header: "Details",
    accessorKey: "id",
    align: "right",
    cell: (_value, row) => (
      <Link
        href={`/admin/payments/${row.id}`}
        aria-label={`Open payment ${row.tranId}`}
        className="-mr-2 inline-flex size-9 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-light-dark hover:text-primary"
      >
        <Eye className="size-4.5" />
      </Link>
    ),
  },
];

export default GetPaymentColumns;
