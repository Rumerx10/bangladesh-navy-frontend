"use client";

import MarqueeNotice from "@/src/components/home/MarqueeNotice";
import { useEffect, useRef, useState } from "react";
import HeaderTopBar from "./HeaderTopBar";
import MobileNav from "./MobileNav";
import NavShadeScope from "./NavShadeScope";
// import TopInfoBar from "./TopInfoBar";

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // The bar is fixed, so pages scroll under it. Its height goes on <html> as
  // `--site-header-h`, for content that sizes itself to the screen left
  // below it (the home gallery). It changes with the breakpoint and with the
  // notice strip, hence measured rather than hard-coded.
  useEffect(() => {
    const element = bar.current;
    if (!element) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty("--site-header-h", `${element.offsetHeight}px`)
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--site-header-h");
    };
  }, []);

  return (
    // The band's colour lives on <header>, for the bar, its menus and the
    // notice strip to share
    <NavShadeScope className="relative lg:pb-10">
      <div
        ref={bar}
        className={`right-scroll-bar-position fixed top-0 right-0 left-0 z-50 transition-shadow duration-300 ${
          scrolled ? "shadow-md" : ""
        }`}
      >
        {/* <TopInfoBar /> */}
        <HeaderTopBar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
        <MarqueeNotice />
      </div>

      {/* Mobile Navigation Drawer + Bottom Nav */}
      <MobileNav open={menuOpen} setOpen={setMenuOpen} />
    </NavShadeScope>
  );
};

export default Header;
