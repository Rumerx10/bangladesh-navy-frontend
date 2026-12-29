import { cn } from "@/src/lib/utils";
import { LucideIcon } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";
import { PiArrowLeftBold } from "react-icons/pi";

/** Each card's own colour, so an eye finds it again. For `OrderSection`'s
 *  `iconTile`. */
export const CARD_TILES = {
  navy: "bg-primary/10 text-primary",
  sky: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  green: "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300",
  purple:
    "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300",
};

export const BackButton = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <Link
    href={href}
    className="group mb-4 flex h-10 w-fit items-center gap-2.5 rounded-lg border border-border bg-card pr-4 pl-1.5 text-sm font-medium text-secondary-dark shadow-xs transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
  >
    <span
      aria-hidden
      className="grid size-7 place-items-center rounded-md bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
    >
      <PiArrowLeftBold className="size-4" />
    </span>
    {children}
  </Link>
);

/** One labelled value inside a `<dl>`. */
export const Fact = ({
  icon: Icon,
  label,
  className,
  children,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={cn("flex min-w-0 items-start gap-3", className)}>
    <Icon
      aria-hidden
      className="mt-0.5 size-4.5 shrink-0 text-muted-foreground"
    />
    <div className="min-w-0">
      <dt className="text-[13px] leading-5 text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium wrap-break-word text-foreground">
        {children}
      </dd>
    </div>
  </div>
);
