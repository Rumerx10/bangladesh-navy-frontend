"use client";

import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "react-toastify";

import { toAddressPayload } from "@/src/components/account/Address/Schema/addressSchema";
import {
  ADDRESSES_QUERY_KEY,
  IAddress,
} from "@/src/components/account/Address/types";
import {
  ICreateOrderPayload,
  IOrder,
  MAX_ORDER_ITEM_QUANTITY,
  ORDER_QUERY_KEYS,
} from "@/src/components/cart/types/order";
import { useAccountStatus } from "@/src/components/layout/rootLayout/Header/useAccountStatus";
import {
  compactPhone,
  isBangladeshMobile,
} from "@/src/components/order/orderPhone";
import { savePlacedOrder } from "@/src/components/order/placedOrder";
import { useStartPayment } from "@/src/components/order/useStartPayment";
import { useGet } from "@/src/hooks/useGet";
import { usePost } from "@/src/hooks/usePost";
import { openLoginModal } from "@/src/lib/redux/features/auth/authSlice";
import { clearCart } from "@/src/lib/redux/features/cart/cartSlice";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";

import {
  checkoutDefaultValues,
  checkoutSchema,
  CheckoutSchemaForm,
} from "../Schema/checkoutSchema";
import PlacingOrder from "../PlacingOrder";
import CheckoutSkeleton from "../Skeleton/CheckoutSkeleton";
import CheckoutForm from "./CheckoutForm";

/** The confirmation page, which also offers Pay now. */
const confirmationHref = (order: IOrder) =>
  `/checkout/success?order=${order.id}&number=${encodeURIComponent(order.orderNumber)}`;

const Checkout = () => {
  const { items, initialized } = useAppSelector((state) => state.cart);
  const { userInformation } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const router = useRouter();
  // Visitors check out as guests. Logging in from the form turns this into
  // a customer's checkout, with their saved addresses.
  const accountStatus = useAccountStatus();
  const isSignedIn = accountStatus === "signed-in";
  // The order placed, while the tab is on its way to Trust Bank or to the
  // confirmation page.
  const [placedOrder, setPlacedOrder] = useState<IOrder | null>(null);
  // Where the customer was in the form when they pressed Place order.
  const leftFormAt = useRef<{ scrollY: number; focused: Element | null }>({
    scrollY: 0,
    focused: null,
  });
  const { startPayment } = useStartPayment();

  const { data: addressData, isLoading: isAddressListLoading } = useGet<
    IAddress[]
  >("/address", ADDRESSES_QUERY_KEY, undefined, { enabled: isSignedIn });
  const addresses = useMemo(
    () =>
      isSignedIn && Array.isArray(addressData?.data) ? addressData.data : [],
    [isSignedIn, addressData]
  );
  // Until we know whether this is a guest, and a customer's addresses arrive.
  const isAddressesLoading =
    accountStatus === "loading" || (isSignedIn && isAddressListLoading);

  const methods = useForm<CheckoutSchemaForm>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: yupResolver(checkoutSchema) as any,
    defaultValues: checkoutDefaultValues,
  });
  const {
    control,
    getValues,
    setValue,
    formState: { dirtyFields },
  } = methods;
  const addressId = useWatch({ control, name: "addressId" });

  // A customer starts on their default address (the API lists it first),
  // unless they began typing one as a guest before logging in. Only
  // customers have saved addresses.
  useEffect(() => {
    if (!isSignedIn) {
      if (getValues("addressMode") === "saved") setValue("addressMode", "new");
      return;
    }
    if (isAddressesLoading || addresses.length === 0) return;
    if (getValues("addressId")) return;
    setValue("addressId", addresses[0].id);
    if (!getValues("address")?.trim()) setValue("addressMode", "saved");
  }, [isSignedIn, isAddressesLoading, addresses, getValues, setValue]);

  // Start a typed address with the account holder's name.
  useEffect(() => {
    const name = [userInformation?.firstName, userInformation?.lastName]
      .filter(Boolean)
      .join(" ");
    if (name && !getValues("fullName")) setValue("fullName", name);
  }, [
    userInformation?.firstName,
    userInformation?.lastName,
    getValues,
    setValue,
  ]);

  // Suggest the mobile number from the account, or else the chosen saved
  // address, until the customer types their own.
  const selectedAddressPhone = addresses.find(
    (address) => address.id === addressId
  )?.phone;
  useEffect(() => {
    if (dirtyFields.phone) return;
    const suggestion = [userInformation?.phone, selectedAddressPhone].find(
      isBangladeshMobile
    );
    if (suggestion) setValue("phone", compactPhone(suggestion));
  }, [
    dirtyFields.phone,
    userInformation?.phone,
    selectedAddressPhone,
    setValue,
  ]);

  // Wait for the cart to load from IndexedDB before deciding it is empty.
  useEffect(() => {
    if (initialized && items.length === 0 && !placedOrder) {
      router.replace("/cart");
    }
  }, [initialized, items.length, placedOrder, router]);

  const {
    mutate: placeOrder,
    isPending,
    error,
  } = usePost<IOrder>(
    "/order",
    (order) => {
      // Rendered before the cart empties, which would otherwise be seen first
      // and bounce the customer to /cart.
      flushSync(() => setPlacedOrder(order));
      dispatch(clearCart());
      // A guest can't fetch the order by id afterwards, so the confirmation
      // page shows what came back here.
      savePlacedOrder(order);

      if (order.totalAmount <= 0) {
        toast.success(`Order ${order.orderNumber} placed`);
        router.replace(confirmationHref(order));
        return;
      }
      // Straight on to Trust Bank. If the payment can't start, the
      // confirmation page offers Pay now; Back from the bank lands there too.
      startPayment(order.id, {
        returnTo: confirmationHref(order),
        onError: () => router.replace(confirmationHref(order)),
      });
    },
    [ADDRESSES_QUERY_KEY, ORDER_QUERY_KEYS.mine]
  );

  // The order's progress takes the form's place, from the top of the page. If
  // the order can't be placed, the form comes back where it was left, with
  // the reason next to the button.
  const isPlacing = isPending || !!placedOrder;
  useLayoutEffect(() => {
    if (isPlacing) window.scrollTo({ top: 0, behavior: "instant" });
  }, [isPlacing]);
  useLayoutEffect(() => {
    if (!error) return;
    const { scrollY, focused } = leftFormAt.current;
    window.scrollTo({ top: scrollY, behavior: "instant" });
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  }, [error]);

  const onSubmit = (values: CheckoutSchemaForm) => {
    leftFormAt.current = {
      scrollY: window.scrollY,
      focused: document.activeElement,
    };

    // One line per product — the API rejects a product listed twice.
    const quantities = new Map<string, number>();
    for (const item of items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity
      );
    }

    const phone = compactPhone(values.phone);
    const useSavedAddress =
      isSignedIn && values.addressMode === "saved" && !!values.addressId;

    const payload: ICreateOrderPayload = {
      phone,
      items: [...quantities].map(([productId, quantity]) => ({
        productId,
        quantity: Math.min(quantity, MAX_ORDER_ITEM_QUANTITY),
      })),
      ...(useSavedAddress
        ? { addressId: values.addressId }
        : {
            address: toAddressPayload({
              // A label names an address-book entry; a guest's address is
              // kept on the order only.
              label: isSignedIn ? (values.label ?? "") : "",
              fullName: values.fullName ?? "",
              phone,
              address: values.address ?? "",
              city: values.city ?? "",
              postcode: values.postcode ?? "",
              country: values.country ?? "",
            }),
          }),
      ...(values.note?.trim() && { note: values.note.trim() }),
    };

    placeOrder({ data: payload });
  };

  if (!placedOrder && (!initialized || items.length === 0)) {
    return <CheckoutSkeleton isGuest={accountStatus === "visitor"} />;
  }

  const ordered = placedOrder?.items ?? items;

  return (
    <>
      {isPlacing && (
        <PlacingOrder
          order={placedOrder}
          itemCount={ordered.reduce((sum, item) => sum + item.quantity, 0)}
          isFree={
            placedOrder
              ? placedOrder.totalAmount <= 0
              : items.every((item) => item.price <= 0)
          }
        />
      )}
      {!placedOrder && (
        // Hidden rather than removed, so it keeps what was typed.
        <div hidden={isPlacing}>
          <FormProvider {...methods}>
            <CheckoutForm
              items={items}
              accountStatus={accountStatus}
              addresses={addresses}
              isAddressesLoading={isAddressesLoading}
              error={error}
              onSubmit={onSubmit}
              onLogIn={() => dispatch(openLoginModal())}
            />
          </FormProvider>
        </div>
      )}
    </>
  );
};

export default Checkout;
