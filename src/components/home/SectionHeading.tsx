"use client";

import { motion } from "framer-motion";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The "see all" link of a home section: a 44px pill — the height of every
 * button on the page — with its arrow in a circle that fills on hover.
 */
export const SectionLink = ({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) => (
  <Link
    href={href}
    className={cn(
      "group inline-flex h-11 shrink-0 items-center gap-3 rounded-full border pr-1.5 pl-5 text-sm font-semibold transition-[background-color,border-color,color,scale] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98]",
      "border-sky-900/10 bg-white/80 text-pBlue hover:border-sky-900/20 hover:bg-white focus-visible:outline-sky-600",
      "dark:border-white/10 dark:bg-white/5 dark:text-white/80 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:outline-sky-300",
      className
    )}
  >
    {children}
    <span
      className={cn(
        "flex size-8 items-center justify-center rounded-full transition-colors duration-300",
        "bg-sky-900/5 group-hover:bg-brand-blue group-hover:text-white",
        "dark:bg-white/10 dark:group-hover:bg-sky-300 dark:group-hover:text-brand-navy"
      )}
    >
      <ArrowRightIcon
        aria-hidden
        className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
      />
    </span>
  </Link>
);

/**
 * The header of a home content section: an optional small live label, the
 * title and a line of description on the left, and the section's "see all"
 * link on the right (under the text on phones). One component, so every section that
 * uses it lines up the same way.
 */
const SectionHeading = ({
  label,
  title,
  description,
  action,
  centered = false,
  className,
}: {
  label?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  /** Centres the text; meant for headings without an `action`. */
  centered?: boolean;
  className?: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, ease: EASE }}
    className={cn(
      "mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mb-10",
      centered && "text-center sm:justify-center",
      className
    )}
  >
    <div>
      {label && (
        <p className="flex items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-300">
          <span aria-hidden className="relative flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-sky-500/70 dark:bg-sky-400/70" />
            <span className="relative size-1.5 rounded-full bg-sky-500 dark:bg-sky-400" />
          </span>
          {label}
        </p>
      )}
      <h2
        className={cn(
          "text-section-title font-bold text-pBlue",
          label && "mt-3"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-1 text-base leading-relaxed text-pretty text-secondary-foreground",
            !centered && "max-w-md"
          )}
        >
          {description}
        </p>
      )}
    </div>
    {action && <div className="self-start sm:self-auto">{action}</div>}
  </motion.div>
);

export default SectionHeading;
