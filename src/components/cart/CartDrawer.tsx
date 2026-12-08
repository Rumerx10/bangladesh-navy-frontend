"use client";

import {
  removeFromCart,
  updateQuantity,
} from "@/src/lib/redux/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import {
  ArrowRight,
  ImageIcon,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCartDrawer } from "./CartProvider";

const CartDrawer = () => {
  const { isOpen, closeDrawer } = useCartDrawer();
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((state) => state.cart);
  const isGuest = useAppSelector((state) => state.permission.role === "GUEST");

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-60 transition-opacity"
          onClick={closeDrawer}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-70 h-screen w-95 max-w-[90vw] bg-card shadow-2xl transform transition-transform duration-300 flex flex-col ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingCart size={18} className="text-liteBlue" />
            <h2 className="text-base font-bold text-pBlue">
              Cart ({totalItems})
            </h2>
          </div>
          <button
            onClick={closeDrawer}
            className="w-8 h-8 rounded-full hover:bg-light-dark flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart size={40} className="text-light-silver mb-3" />
              <p className="text-sm text-secondary-foreground">
                Your cart is empty
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${JSON.stringify(item.selectedAttributes ?? {})}`}
                  className="flex gap-3 pb-4 border-b border-border"
                >
                  <div className="w-16 h-16 rounded-lg bg-light-dark overflow-hidden shrink-0 relative">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.style.display = "none";
                          target.parentElement?.classList.add(
                            "flex",
                            "items-center",
                            "justify-center"
                          );
                          const icon = document.createElement("div");
                          icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-muted-foreground"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`;
                          target.parentElement?.appendChild(icon);
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <ImageIcon size={24} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeDrawer}
                      className="text-sm font-medium text-foreground line-clamp-1 hover:text-liteBlue"
                    >
                      {item.name}
                    </Link>
                    <p className="text-sm font-bold text-pBlue mt-1">
                      ৳{item.price.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-border rounded">
                        <button
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                productId: item.productId,
                                selectedAttributes: item.selectedAttributes,
                                quantity: item.quantity - 1,
                              })
                            )
                          }
                          disabled={item.quantity <= 1}
                          className="w-6 h-6 flex items-center justify-center text-secondary-foreground hover:bg-light disabled:opacity-30 cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-6 h-6 flex items-center justify-center text-xs font-semibold border-x border-border">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            dispatch(
                              updateQuantity({
                                productId: item.productId,
                                selectedAttributes: item.selectedAttributes,
                                quantity: item.quantity + 1,
                              })
                            )
                          }
                          disabled={item.quantity >= item.stock}
                          className="w-6 h-6 flex items-center justify-center text-secondary-foreground hover:bg-light disabled:opacity-30 cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        onClick={() =>
                          dispatch(
                            removeFromCart({
                              productId: item.productId,
                              selectedAttributes: item.selectedAttributes,
                            })
                          )
                        }
                        className="ml-auto text-muted-foreground hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-secondary-foreground">
                Subtotal
              </span>
              <span className="text-lg font-bold text-pBlue">
                ৳{subtotal.toLocaleString()}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-brand-blue text-white font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Checkout
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/cart"
              onClick={closeDrawer}
              className="flex items-center justify-center w-full py-2.5 rounded-lg border border-border text-foreground font-medium text-sm hover:bg-light transition-colors"
            >
              View cart
            </Link>
            {isGuest && (
              <p className="text-center text-xs text-muted-foreground">
                Check out as a guest, or log in to keep your orders in one
                place. Your cart stays in this browser.
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
