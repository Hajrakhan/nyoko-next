"use client";

import { Map as MapIcon,  } from "lucide-react";

export type HomeTab = "map" | "list" | "explore"  | "upload"; 
;

interface HomeTabsProps {
  active: HomeTab;
  onChange: (tab: HomeTab) => void;
  className?: string;
  tabs?: HomeTabItem[];

}
interface HomeTabItem {
  id: HomeTab;
  label: string;
  icon: typeof MapIcon;
}
 

export default function HomeTabs({tabs,active, onChange, className = "" }: HomeTabsProps) {
  return (
    <div
      className={`flex items-center gap-1 bg-[var(--kCardsColor)] rounded-xl p-1 ${className}`}
      role="tablist"
    >
      {tabs?.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 border-b-2 text-sm transition-colors ${
              isActive
                ? "border-[var(--kBodyTextColor)] text-[var(--kBodyTextColor)] font-semibold"
                : "border-transparent text-[var(--kBodyTextColor)] hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
