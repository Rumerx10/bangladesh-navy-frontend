"use client";

import { IOrder, ORDER_QUERY_KEYS } from "@/src/components/cart/types/order";
import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { usePatch } from "@/src/hooks/usePatch";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";

const REASON_MAX = 500;

const CancelOrderDialog = ({
  order,
  isOpen,
  onClose,
}: {
  order: Pick<IOrder, "id" | "orderNumber">;
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [reason, setReason] = useState("");

  const { mutate, isPending, error, reset } = usePatch<IOrder>(() => {
    toast.success(`Order ${order.orderNumber} cancelled`);
    setReason("");
    onClose();
  }, [
    ORDER_QUERY_KEYS.detail(order.id),
    ORDER_QUERY_KEYS.tracking(order.id),
    ORDER_QUERY_KEYS.mine,
  ]);

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      {/* grid-cols-1 keeps a long unbroken word from widening the dialog's
          one column; max-h + scroll keeps the buttons reachable above a
          phone's keyboard */}
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-1 overflow-y-auto bg-card scrollbar-modern sm:max-w-md">
        <DialogHeader className="min-w-0">
          {/* pr-6 clears the close button in the corner */}
          <DialogTitle className="pr-6 leading-snug wrap-break-word">
            Cancel order {order.orderNumber}?
          </DialogTitle>
          <DialogDescription>
            This can&apos;t be undone. To get these items you would need to
            place a new order.
          </DialogDescription>
        </DialogHeader>

        <div>
          <label
            htmlFor="cancel-reason"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Reason{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <textarea
            id="cancel-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={REASON_MAX}
            rows={3}
            placeholder="e.g. Ordered the wrong chart"
            className="w-full min-w-0 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:ring-2 focus:ring-primary/10 focus:outline-none"
          />
        </div>

        <ErrorMessage error={error} />

        <DialogFooter className="gap-2">
          <button
            type="button"
            onClick={close}
            className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm font-medium whitespace-nowrap text-foreground hover:bg-light"
          >
            Keep order
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              mutate({
                url: `/order/${order.id}/cancel`,
                data: reason.trim() ? { reason: reason.trim() } : {},
              })
            }
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white hover:bg-red-700 disabled:opacity-60"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            Cancel order
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CancelOrderDialog;
