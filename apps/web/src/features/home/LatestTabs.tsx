"use client";

import { useState, type ReactNode } from "react";
import { SparkleIcon } from "@/components/ui/icons";
import { SECTION_PANEL, SectionHead } from "@/components/ui/SectionHead";
import { useTabIndicator } from "@/components/ui/use-tab-indicator";

export interface LatestTab {
  id: string;
  label: string;
  content: ReactNode;
}

/** The "وصل حديثًا" panel: its head carries an "all / used / new" toggle over lists the server already rendered. The navy pill slides to the chosen tab and its list rises in. */
export function LatestTabs({ title, groupLabel, tabs }: { title: string; groupLabel: string; tabs: LatestTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const [switched, setSwitched] = useState(false);
  const row = useTabIndicator<HTMLDivElement>(active);

  return (
    <div className={SECTION_PANEL}>
      <SectionHead icon={<SparkleIcon size={22} />} title={title}>
        <div ref={row} role="group" aria-label={groupLabel} className="tabs-slide flex gap-1 rounded-full bg-sunken p-1 ring-1 ring-line [--ind-radius:9999px]">
          <span aria-hidden="true" className="tab-indicator" />
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={tab.id === active}
              data-active={tab.id === active}
              onClick={() => { setActive(tab.id); setSwitched(true); }}
              className={`relative h-9 rounded-full px-4 text-sm font-semibold transition-colors ${tab.id === active ? "" : "text-ink-muted hover:text-ink"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </SectionHead>
      {tabs.map((tab) => (
        <div key={tab.id} hidden={tab.id !== active} className={switched ? "tab-rise" : undefined}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}
