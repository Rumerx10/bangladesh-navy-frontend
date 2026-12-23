"use client";
import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import logo from "@/public/logo.png";
import ThemeToggle from "@/src/components/theme/ThemeToggle";
import { siteConfig } from "@/src/config/siteConfig";
import HeaderCartButton from "./HeaderCartButton";

interface MobileHeaderProps {
  menuOpen: boolean;
  setMenuOpen: (value: boolean) => void;
}

const MobileHeader = ({ menuOpen, setMenuOpen }: MobileHeaderProps) => {
  return (
    <div className="lg:hidden">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center justify-between w-full">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Image
              src={logo}
              alt={siteConfig.name}
              width={36}
              height={36}
              className="w-9 h-9 object-contain"
            />
            <div>
              <span className="text-sm font-bold text-nav-ink leading-tight block">
                {siteConfig.name}
              </span>
              <span className="text-[9px] text-nav-ink-muted leading-tight block">
                {siteConfig.description}
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle className="size-10 text-nav-ink" />
            {/* No account control here: log in, and the profile once signed
                in, live at the foot of the nav drawer */}
            <HeaderCartButton />

            {/* Hamburger — a 40px round button like the two beside it */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-nav-ink transition-colors hover:bg-nav-wash focus-visible:ring-2 focus-visible:ring-nav-ink/60 focus-visible:outline-none"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileHeader;
