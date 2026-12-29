"use client";

import {
  IProduct,
  PRODUCT_CATEGORY_LABELS,
} from "@/src/components/admin/ContentManagement/products/types";
import { MAX_ORDER_ITEM_QUANTITY } from "@/src/components/cart/types/order";
import { formatMoney } from "@/src/components/order/orderDisplay";
import { OrderItemThumb } from "@/src/components/order/OrderParts";
import { cn } from "@/src/lib/utils";
import { Minus, PackagePlus, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { CustomerOrderValues } from "../Schema/customerOrderSchema";
import SearchPicker from "./SearchPicker";

const productDetails = (product: Pick<IProduct, "chartCode" | "category">) =>
  [
    product.chartCode,
    product.category && PRODUCT_CATEGORY_LABELS[product.category],
  ]
    .filter(Boolean)
    .join(" · ");

/** The storefront's rule too: only a product with a price can be ordered. */
const hasPrice = (product: Pick<IProduct, "price">) =>
  product.price != null && product.price > 0;

const matchesProduct = (product: IProduct, query: string) => {
  const needle = query.toLowerCase();
  return [product.nameEn, product.nameBn, product.chartCode]
    .filter((text) => text != null)
    .some((text) => String(text).toLowerCase().includes(needle));
};

const clampQuantity = (value: number) =>
  Math.min(MAX_ORDER_ITEM_QUANTITY, Math.max(1, Math.round(value) || 1));

const stepButton =
  "grid size-8 cursor-pointer place-items-center text-secondary-foreground transition-colors hover:bg-light hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40";

/** The products on the order, found by search. The API takes each product
 *  once, so picking one already on the order adds one more instead. */
const OrderItemsField = () => {
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<CustomerOrderValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
    keyName: "key",
  });
  const lines = useWatch({ control, name: "items" });

  const setQuantity = (index: number, quantity: number) =>
    setValue(`items.${index}.quantity`, clampQuantity(quantity), {
      shouldValidate: true,
    });

  const addProduct = (product: IProduct) => {
    const index = lines.findIndex((line) => line.productId === product.id);
    if (index >= 0) {
      setQuantity(index, lines[index].quantity + 1);
      return;
    }
    append({
      productId: product.id,
      quantity: 1,
      name: product.nameEn,
      chartCode: product.chartCode == null ? null : String(product.chartCode),
      price: product.price ?? 0,
      image: product.images?.[0] ?? null,
    });
  };

  const listError = errors.items?.message ?? errors.items?.root?.message;

  return (
    <div className="space-y-4">
      {/* The API ignores `search` on /product and the catalogue is small, so
          it's fetched whole (sharing the header search's copy) and matched
          here */}
      <SearchPicker<IProduct>
        endpoint="/product"
        queryKey={["product-public", "all"]}
        params={{ sortOrder: "asc", status: "ACTIVE" }}
        matches={matchesProduct}
        label="Add a product"
        icon={PackagePlus}
        searchPlaceholder="Chart name or number"
        emptyMessage="No product found"
        getKey={(product) => product.id}
        // The order is priced from the catalogue, so it needs a price there.
        isDisabled={(product) => !hasPrice(product)}
        renderItem={(product) => (
          <div className="flex w-full min-w-0 items-center gap-3">
            <OrderItemThumb
              src={product.images?.[0] ?? null}
              alt={product.nameEn}
              className="size-9"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {product.nameEn}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {productDetails(product)}
              </p>
            </div>
            <span className="shrink-0 text-xs font-semibold text-foreground tabular-nums">
              {hasPrice(product) ? formatMoney(product.price ?? 0) : "No price"}
            </span>
          </div>
        )}
        onSelect={addProduct}
      />

      {fields.length === 0 ? (
        <p
          className={cn(
            "rounded-lg border border-dashed px-4 py-8 text-center text-sm",
            listError
              ? "border-rose-300 text-rose-500"
              : "border-border text-muted-foreground"
          )}
        >
          {listError ?? "No products yet. Search above to add one."}
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {fields.map((field, index) => {
            const line = lines[index] ?? field;
            return (
              <li
                key={field.key}
                className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap"
              >
                <OrderItemThumb
                  src={line.image}
                  alt={line.name}
                  className="size-12"
                />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="line-clamp-2 text-sm font-medium wrap-break-word text-foreground">
                    {line.name}
                  </p>
                  <p className="text-xs wrap-break-word text-muted-foreground">
                    {line.chartCode ? `${line.chartCode} · ` : ""}
                    {formatMoney(line.price)} each
                  </p>
                </div>
                <div
                  role="group"
                  aria-label={`Quantity of ${line.name}`}
                  className="flex shrink-0 items-center overflow-hidden rounded-lg border border-border"
                >
                  <button
                    type="button"
                    aria-label="One fewer"
                    disabled={line.quantity <= 1}
                    onClick={() => setQuantity(index, line.quantity - 1)}
                    className={stepButton}
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={line.quantity}
                    onChange={(e) =>
                      setQuantity(
                        index,
                        Number(e.target.value.replace(/\D/g, ""))
                      )
                    }
                    aria-label="Quantity"
                    className="h-8 w-11 border-x border-border bg-transparent text-center text-sm tabular-nums focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="One more"
                    disabled={line.quantity >= MAX_ORDER_ITEM_QUANTITY}
                    onClick={() => setQuantity(index, line.quantity + 1)}
                    className={stepButton}
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="ml-auto min-w-24 shrink-0 text-right text-sm font-semibold whitespace-nowrap text-foreground tabular-nums">
                  {formatMoney(line.price * line.quantity)}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${line.name}`}
                  onClick={() => remove(index)}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default OrderItemsField;
