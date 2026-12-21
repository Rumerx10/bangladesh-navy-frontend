"use client";

import { PAYMENT_QUERY_KEYS } from "@/src/components/admin/payments/types";
import { ORDER_QUERY_KEYS } from "@/src/components/cart/types/order";
import { getBaseUrl } from "@/src/config/envConfig";
import { authKey } from "@/src/constants/auth/storageKey";
import { axiosInstance } from "@/src/helpers/axios/axiosInstance";
import { getCookies } from "@/src/utils/local-storage";
import { useQueryClient } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "react-toastify";
import { io } from "socket.io-client";
import {
  playNotificationSound,
  unlockNotificationSound,
} from "./notificationSound";
import {
  INotification,
  NOTIFICATION_ENDPOINTS,
  NOTIFICATION_QUERY_KEYS,
  notificationHref,
} from "./types";

const NEW_NOTIFICATION_EVENT = "notification:new";

/** Sockets live on the server root, not under the REST prefix:
 *  http://host:8003/api/v1 → http://host:8003/notifications */
const socketUrl = () =>
  `${new URL(getBaseUrl(), window.location.origin).origin}/notifications`;

const isExpired = (token?: string) => {
  if (!token) return true;
  try {
    const { exp } = jwtDecode<{ exp?: number }>(token);
    return exp !== undefined && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

/** Live notifications for the signed-in admin. Mount once, in the admin
 *  header: each mount opens its own connection. */
export const useNotificationSocket = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    if (!getCookies(authKey)) return;
    let disposed = false;

    const socket = io(socketUrl(), {
      // a function, so every reconnect sends the current (maybe refreshed) token
      auth: (cb) => cb({ token: getCookies(authKey) }),
    });

    socket.on(NEW_NOTIFICATION_EVENT, (notification: INotification) => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.all });
      // the page behind the bell may be showing the list this changed
      if (notification.type === "CONTACT_SUBMITTED") {
        queryClient.invalidateQueries({
          queryKey: ["query-suggestion-management"],
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.admin });
        // a new order changes the sales totals as much as a payment does
        queryClient.invalidateQueries({ queryKey: PAYMENT_QUERY_KEYS.all });
        if (notification.data?.orderId) {
          queryClient.invalidateQueries({
            queryKey: ORDER_QUERY_KEYS.detail(notification.data.orderId),
          });
        }
      }
      playNotificationSound();
      // plain text: the message holds what a customer typed
      const href = notificationHref(notification);
      const showToast = notification.data?.isDuplicate
        ? toast.warning
        : notification.type === "PAYMENT_RECEIVED"
          ? toast.success
          : toast.info;
      showToast(`${notification.title}: ${notification.message}`, {
        // clicking the toast opens the order, like clicking it in the bell
        onClick: href
          ? () => {
              axiosInstance
                .patch(NOTIFICATION_ENDPOINTS.read(notification.id), {})
                .then(() =>
                  queryClient.invalidateQueries({
                    queryKey: NOTIFICATION_QUERY_KEYS.all,
                  })
                )
                .catch(() => undefined);
              router.push(href);
            }
          : undefined,
      });
    });

    // The server checks the token only when a socket connects, and drops the
    // socket if it fails. An expired token is refreshed by any API call (the
    // axios interceptor swaps it on "jwt expired"), then we connect again.
    // Any other rejection is final, so this cannot loop.
    socket.on("disconnect", async (reason) => {
      if (reason !== "io server disconnect") return; // socket.io retries the rest
      if (!isExpired(getCookies(authKey))) return;
      try {
        await axiosInstance.get(NOTIFICATION_ENDPOINTS.unreadCount);
        if (!disposed && !isExpired(getCookies(authKey))) socket.connect();
      } catch {
        // refresh failed: the interceptor has already logged the user out
      }
    });

    return () => {
      disposed = true;
      socket.disconnect();
    };
  }, [queryClient, router]);

  // the first click or key press on the page unlocks the chime
  useEffect(() => {
    window.addEventListener("pointerdown", unlockNotificationSound);
    window.addEventListener("keydown", unlockNotificationSound);
    return () => {
      window.removeEventListener("pointerdown", unlockNotificationSound);
      window.removeEventListener("keydown", unlockNotificationSound);
    };
  }, []);
};
