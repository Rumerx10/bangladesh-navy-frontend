"use client";
import ThemeToggle from "@/src/components/theme/ThemeToggle";
import HeaderAccount from "./HeaderAccount";
import HeaderCartButton from "./HeaderCartButton";
import SiteSearch from "./SiteSearch";

const HeaderTopBarActions = () => {
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <SiteSearch />
      {/* Every control in the bar is 40px, the nav items' height */}
      <ThemeToggle className="size-10 text-nav-ink focus-visible:ring-nav-ink/60" />
      <HeaderCartButton />
      <HeaderAccount />
    </div>
  );
};

export default HeaderTopBarActions;
