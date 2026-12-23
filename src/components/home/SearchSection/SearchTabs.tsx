import { ISearchTab } from "@/src/components/types";
import { cn } from "@/src/lib/utils";

interface SearchTabsProps {
  tabs: ISearchTab[];
  activeTab: string;
  onTabChange: (id: string) => void;
}

const SearchTabs = ({ tabs, activeTab, onTabChange }: SearchTabsProps) => {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-1">
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={active}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              // A 36px chip with a 44px tap target: the ::before reaches
              // 4px above and below it
              "relative h-9 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors duration-200 before:absolute before:inset-x-0 before:-inset-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-300",
              active
                ? "bg-brand-navy text-white shadow-md"
                : "bg-light-dark text-secondary-foreground hover:bg-light-silver"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default SearchTabs;
