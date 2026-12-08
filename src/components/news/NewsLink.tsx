"use client";

import Link from "next/link";
import { createContext, useContext, type ComponentProps } from "react";
import { INewsItem } from "../types";

/** Opens a story over the page; `frame` is the photo frame it flies from. */
export type OpenNews = (news: INewsItem, frame: HTMLElement | null) => void;

/** Set by NewsQuickViewProvider. */
export const NewsQuickViewContext = createContext<OpenNews | null>(null);

type NewsLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  news: INewsItem;
};

/**
 * A link to a story's page. A plain click opens the story over the page
 * instead (NewsQuickView), its photo flying out of the card: mark the
 * photo's frame inside the link with data-news-image={news.id}. A click for
 * a new tab, or a page without the quick view, follows the link.
 */
export const NewsLink = ({ news, onClick, ...props }: NewsLinkProps) => {
  const open = useContext(NewsQuickViewContext);
  return (
    <Link
      {...props}
      href={`/about/news/${news.id}`}
      onClick={(event) => {
        onClick?.(event);
        if (!open || event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
        event.preventDefault();
        open(
          news,
          event.currentTarget.querySelector<HTMLElement>(
            `[data-news-image="${CSS.escape(news.id)}"]`
          )
        );
      }}
    />
  );
};
