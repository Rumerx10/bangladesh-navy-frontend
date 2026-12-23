"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { cn } from "@/src/lib/utils";
import { bandStops } from "./desktop-nav/navShades";
import { sectionForPath } from "./desktop-nav/useDesktopNav";

/** Lets the desktop nav say which section it points at — hovered, or with
 *  its menu open — or `null` when it points at none. */
const PointSectionContext = createContext<(section: string | null) => void>(
  () => {}
);

export const usePointSection = () => useContext(PointSectionContext);

/**
 * The site's <header>, carrying the band's colour for everything inside it to
 * paint with: the shade of the section the desktop nav points at, else of the
 * page's own section. The page's section comes from the URL, so the server
 * renders the right shade and a page load doesn't fade into it.
 *
 * The header's content comes in as `children`, so a change of shade
 * re-renders this element alone and the colour does the rest in CSS.
 */
const NavShadeScope = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => {
  const pathname = usePathname();
  const [pointed, setPointed] = useState<string | null>(null);

  return (
    <PointSectionContext.Provider value={setPointed}>
      <header
        className={cn("nav-band-scope", className)}
        style={bandStops(pointed ?? sectionForPath(pathname))}
      >
        {children}
      </header>
    </PointSectionContext.Provider>
  );
};

export default NavShadeScope;
