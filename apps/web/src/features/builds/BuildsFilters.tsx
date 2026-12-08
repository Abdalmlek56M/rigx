import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { USAGES } from "@/lib/usage";
import { CatalogClickTracker } from "@/features/catalog/CatalogClickTracker";
import { BudgetSelect } from "./BudgetSelect";
import { buildsHref, type BuildsState } from "./build-query";

const chip = "flex h-10 items-center rounded-full px-4 text-[13.5px] font-semibold transition-colors duration-150 motion-reduce:transition-none";

/** A bar of usage chips (all + each usage) and the budget select; both live in the URL. */
export async function BuildsFilters({ state }: { state: BuildsState }) {
  const t = await getTranslations("builds");
  const tu = await getTranslations("usage");
  const chips = [{ usage: null, label: t("all") }, ...USAGES.map((usage) => ({ usage, label: tu(usage) }))];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-line bg-surface px-3 py-2.5 shadow-soft md:px-4">
      <CatalogClickTracker queryKey={JSON.stringify(state)} />
      <div role="group" aria-label={t("usageGroup")} className="flex flex-wrap gap-1">
        {chips.map((entry) => {
          const selected = state.usage === entry.usage;
          return (
            <Link
              key={entry.label}
              href={buildsHref(state, { usage: entry.usage })}
              aria-current={selected ? "true" : undefined}
              className={`${chip} ${selected ? "bg-flame text-white" : "text-ink-muted hover:bg-sunken hover:text-ink"}`}
            >
              {entry.label}
            </Link>
          );
        })}
      </div>
      <BudgetSelect state={state} />
    </div>
  );
}
