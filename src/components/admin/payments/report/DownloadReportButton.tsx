"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { IPaymentFilters } from "../types";
import { downloadPaymentCsv } from "./downloadPaymentCsv";
import { downloadPaymentPdf } from "./downloadPaymentPdf";

const FORMATS = [
  {
    label: "PDF report",
    description: "Every transaction, for printing",
    icon: FileText,
    download: downloadPaymentPdf,
  },
  {
    label: "Spreadsheet (CSV)",
    description: "Every transaction, for Excel",
    icon: FileSpreadsheet,
    download: downloadPaymentCsv,
  },
];

/** Downloads what the page is showing: same dates, same filters, every page
 *  of the list. */
export const DownloadReportButton = ({
  filters,
  totalItems,
  disabled,
}: {
  filters: IPaymentFilters;
  totalItems: number;
  disabled: boolean;
}) => {
  const [isPreparing, setIsPreparing] = useState(false);

  const handleDownload = async (
    download: (filters: IPaymentFilters) => Promise<void>
  ) => {
    setIsPreparing(true);
    try {
      await download(filters);
    } catch {
      toast.error("Couldn't prepare the report. Please try again.");
    } finally {
      setIsPreparing(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled || isPreparing}
        className="inline-flex h-11.5 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPreparing ? (
          <Loader2 className="size-4.5 animate-spin" />
        ) : (
          <Download className="size-4.5" />
        )}
        {isPreparing ? "Preparing report" : "Download report"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-76 p-1.5">
        <DropdownMenuLabel className="px-2.5 text-[13px] font-normal text-muted-foreground">
          {totalItems.toLocaleString("en-US")}{" "}
          {totalItems === 1 ? "transaction" : "transactions"} with the current
          filters
        </DropdownMenuLabel>
        {FORMATS.map(({ label, description, icon: Icon, download }) => (
          <DropdownMenuItem
            key={label}
            onSelect={() => handleDownload(download)}
            className="cursor-pointer gap-3 px-2.5 py-2"
          >
            <Icon className="size-5 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="text-[13px] text-muted-foreground">{description}</p>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
