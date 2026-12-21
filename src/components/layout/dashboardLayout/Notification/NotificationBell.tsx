"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import { Skeleton } from "@/src/components/ui/skeleton";
import { useGet } from "@/src/hooks/useGet";
import { usePatch } from "@/src/hooks/usePatch";
import { cn } from "@/src/lib/utils";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CreditCard,
  MessageSquare,
  ShoppingBag,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  isSoundEnabled,
  playNotificationSound,
  setSoundEnabled,
  unlockNotificationSound,
} from "./notificationSound";
import {
  INotification,
  NOTIFICATION_ENDPOINTS,
  NOTIFICATION_LIST_LIMIT,
  NOTIFICATION_QUERY_KEYS,
  notificationHref,
} from "./types";
import { useNotificationSocket } from "./useNotificationSocket";

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  // read lazily: only the open panel shows it, so server and client agree
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const router = useRouter();
  useNotificationSocket();

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) {
      // a preview, so the admin hears what they turned on
      unlockNotificationSound();
      playNotificationSound();
    }
  };

  const { data: unreadData } = useGet<{ count: number }>(
    NOTIFICATION_ENDPOINTS.unreadCount,
    NOTIFICATION_QUERY_KEYS.unreadCount
  );
  const unread = unreadData?.data?.count ?? 0;

  // the list is fetched only while the panel is open
  const { data: listData, isLoading } = useGet<INotification[]>(
    NOTIFICATION_ENDPOINTS.list,
    NOTIFICATION_QUERY_KEYS.list,
    { limit: NOTIFICATION_LIST_LIMIT },
    { enabled: open }
  );
  const notifications = listData?.data ?? [];

  const { mutate: markRead } = usePatch(undefined, [
    NOTIFICATION_QUERY_KEYS.all,
  ]);
  const { mutate: markAllRead, isPending: markingAll } = usePatch(
    undefined,
    [NOTIFICATION_QUERY_KEYS.all],
    NOTIFICATION_ENDPOINTS.readAll
  );

  const handleClick = (notification: INotification) => {
    if (!notification.readAt) {
      markRead({ url: NOTIFICATION_ENDPOINTS.read(notification.id), data: {} });
    }
    const href = notificationHref(notification);
    if (href) {
      setOpen(false);
      router.push(href);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={
            unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
          }
          title="Notifications"
          className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-current transition-colors duration-200 hover:bg-nav-wash focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
        >
          <Bell className="size-5" aria-hidden />
          {unread > 0 && (
            <span
              aria-hidden
              className="absolute -top-0.5 -right-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] leading-none font-semibold text-white tabular-nums ring-2 ring-brand-navy"
            >
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(24rem,calc(100vw-1.5rem))] p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <div className="flex items-center gap-3">
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markAllRead({})}
                disabled={markingAll}
                className="inline-flex cursor-pointer items-center gap-1 rounded text-xs font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCheck className="size-3.5" aria-hidden />
                Mark all as read
              </button>
            )}
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label="Notification sound"
              title={soundOn ? "Sound on" : "Sound off"}
              className="grid size-7 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none"
            >
              {soundOn ? (
                <Volume2 className="size-4" aria-hidden />
              ) : (
                <VolumeX className="size-4" aria-hidden />
              )}
            </button>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto scrollbar-thin">
          {isLoading ? (
            <ul className="divide-y">
              {Array.from({ length: 3 }, (_, i) => (
                <li key={i} className="flex gap-3 px-4 py-3">
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-1/3" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </li>
              ))}
            </ul>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-muted-foreground">
              <Bell className="size-6 opacity-50" aria-hidden />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <ul className="divide-y">
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onClick={() => handleClick(notification)}
                />
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

const notificationIcon = (n: INotification) => {
  if (n.type === "PAYMENT_RECEIVED" && n.data?.isDuplicate) {
    return {
      icon: AlertTriangle,
      className: "bg-red-500/10 text-red-600 dark:text-red-400",
    };
  }
  if (n.type === "PAYMENT_RECEIVED") {
    return {
      icon: CreditCard,
      className: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    };
  }
  if (n.type === "ORDER_PLACED") {
    return {
      icon: ShoppingBag,
      className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    };
  }
  return {
    icon: MessageSquare,
    className: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  };
};

const NotificationItem = ({
  notification,
  onClick,
}: {
  notification: INotification;
  onClick: () => void;
}) => {
  const isUnread = !notification.readAt;
  const { icon: Icon, className: iconClassName } =
    notificationIcon(notification);

  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "flex w-full cursor-pointer gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted focus-visible:outline-none",
          isUnread && "bg-primary/5"
        )}
      >
        <span
          className={cn(
            "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full",
            iconClassName
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>

        {/* Rendered as text only: the message holds what a customer typed,
            so it must never go through dangerouslySetInnerHTML. */}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "truncate text-sm",
                isUnread ? "font-semibold" : "font-medium"
              )}
            >
              {notification.title}
            </span>
            {isUnread && (
              <>
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full bg-primary"
                />
                <span className="sr-only">(unread)</span>
              </>
            )}
          </span>
          <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
            {notification.message}
          </span>
          <time
            dateTime={notification.createdAt}
            className="mt-1 block text-[11px] text-muted-foreground/80"
          >
            {formatDistanceToNow(new Date(notification.createdAt), {
              addSuffix: true,
            })}
          </time>
        </span>
      </button>
    </li>
  );
};

export default NotificationBell;
