export type NotificationType =
  "ORDER_PLACED" | "PAYMENT_RECEIVED" | "CONTACT_SUBMITTED";

export interface INotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data: {
    orderId?: string;
    orderNo?: string;
    tranId?: string;
    /** The order was already paid: this payment needs a refund. */
    isDuplicate?: boolean;
    contactId?: string;
    contactType?: "CONTACT_INFORMATION" | "QUERY_SUGGESTION";
  } | null;
  readAt: string | null;
  createdAt: string;
}

export const NOTIFICATION_ENDPOINTS = {
  list: "/notifications",
  unreadCount: "/notifications/unread-count",
  readAll: "/notifications/read-all",
  read: (id: string) => `/notifications/${id}/read`,
};

/** Everything shares the "notifications" prefix, so invalidating it refreshes
 *  the badge and the list together. */
export const NOTIFICATION_QUERY_KEYS = {
  all: ["notifications"],
  list: ["notifications", "list"],
  unreadCount: ["notifications", "unread-count"],
};

export const NOTIFICATION_LIST_LIMIT = 15;

/** Where clicking a notification takes the admin; null when no admin page
 *  lists that record (general contact messages have none yet). */
export const notificationHref = (n: INotification): string | null => {
  if (
    (n.type === "ORDER_PLACED" || n.type === "PAYMENT_RECEIVED") &&
    n.data?.orderId
  ) {
    return `/admin/orders/${n.data.orderId}`;
  }
  if (
    n.type === "CONTACT_SUBMITTED" &&
    n.data?.contactType === "QUERY_SUGGESTION"
  ) {
    return "/admin/contact-us/query-suggestion";
  }
  return null;
};
