"use client";

import { useEffect, useState } from "react";
import { cn } from "@/src/lib/utils";
import { usePointSection } from "../NavShadeScope";
import BentoMenu, { ACTIVE_FILL } from "./BentoMenu";
import MenuPanel from "./MenuPanel";
import NavTrigger from "./NavTrigger";
import { BarShell, Chevron } from "./kit";
import {
  MORE_LABEL,
  hasMenu,
  navEntries,
  useDesktopNav,
} from "./useDesktopNav";

/** The band: the header's shared shade (see `NavShadeScope`), which the
 *  dropdowns and the notice strip paint with too. */
const Band = () => (
  <span aria-hidden className="absolute inset-0 -z-10 bg-nav-band" />
);

/** The desktop header bar (lg+): a sea-blue band that shifts shade with the
 *  section you point at; menus open as bento grids. The bar stays 96px, so
 *  the page below never moves. */
const DesktopNav = () => {
  const nav = useDesktopNav();
  const [hovered, setHovered] = useState<string | null>(null);
  // The section being pointed at, or whose menu is open, sets the shade of
  // the whole header; with none, it rests on the page's own section. "More"
  // isn't a section, so it keeps the page's shade.
  const pointed = hovered ?? nav.openMenu;
  const pointedSection = pointed && pointed !== MORE_LABEL ? pointed : null;
  const pointSection = usePointSection();
  useEffect(() => {
    pointSection(pointedSection);
  }, [pointSection, pointedSection]);

  return (
    // No bottom border: the band layer fills the box inside the border, so a
    // border would be a see-through line between the bar and the notice strip
    <BarShell layers={<Band />}>
      <nav ref={(node) => nav.bindRoot(node)} aria-label="Main">
        <ul
          className="flex items-center gap-1"
          onMouseLeave={() => setHovered(null)}
        >
          {navEntries.map((entry) => {
            const { label } = entry.item;
            const isOpen = nav.openMenu === label;
            const active = nav.isEntryActive(entry);
            return (
              <li key={label} className={cn("relative", entry.visibility)}>
                <NavTrigger
                  entry={entry}
                  nav={nav}
                  hover
                  onPointerEnter={() => setHovered(label)}
                  className={cn(
                    "flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-200",
                    active
                      ? cn(ACTIVE_FILL, "text-white")
                      : "border-transparent text-nav-ink-muted hover:bg-white/10 hover:text-nav-ink aria-expanded:bg-white/10 aria-expanded:text-nav-ink"
                  )}
                >
                  {label}
                  {hasMenu(entry) && (
                    <Chevron open={isOpen} className="opacity-70" />
                  )}
                </NavTrigger>

                {hasMenu(entry) && (
                  <MenuPanel
                    open={isOpen}
                    nav={nav}
                    gapClassName="pt-4"
                    className="rounded-2xl border border-white/12 bg-nav-band-panel shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_30px_60px_-20px_rgb(0_10_30/0.85)] backdrop-blur-xl"
                  >
                    <BentoMenu entry={entry} nav={nav} />
                  </MenuPanel>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </BarShell>
  );
};

export default DesktopNav;
