import { useLocale, useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { Card } from "@/components/ui/Card";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CaseIcon, ShieldIcon } from "@/components/ui/icons";
import { parseCondition } from "@/lib/condition";
import { formatEgp } from "@/lib/format";
import { BuildPartIcon } from "./BuildCard";
import { showPartPrices } from "./build-view";

/** What the build is made of: hardware icon + model, جديد / مستعمل, warranty badge, and each part's price for splittable builds. */
export function BuildPartsTable({ build }: { build: Schemas["AssemblyPublicView"] }) {
  const t = useTranslations("build.parts");
  const locale = useLocale();
  const prices = showPartPrices(build);

  return (
    <Card title={t("title")} icon={CaseIcon} padding="none" className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[15px]">
          <thead>
            <tr className="border-b border-line bg-paper/70 text-start type-label">
              <th scope="col" className="px-5 py-3.5 text-start font-medium">{t("name")}</th>
              <th scope="col" className="px-3 py-3.5 text-start font-medium">{t("condition")}</th>
              <th scope="col" className="px-3 py-3.5 text-start font-medium">{t("warranty")}</th>
              {prices ? <th scope="col" className="px-5 py-3.5 text-end font-medium">{t("price")}</th> : null}
            </tr>
          </thead>
          <tbody>
            {build.units.map((unit) => {
              const condition = parseCondition(unit.condition);
              return (
                <tr key={unit.stockItemCode} className="border-b border-line transition-colors hover:bg-paper/60 last:border-b-0">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-paper text-orange-text ring-1 ring-line">
                        <BuildPartIcon name={unit.name} size={16} />
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span dir="ltr" className="text-start font-bold text-ink [unicode-bidi:isolate]">{unit.name}</span>
                        <span dir="ltr" className="font-mono text-xs text-ink-muted">{unit.stockItemCode}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">{condition ? <ConditionBadge condition={condition} /> : null}</td>
                  <td className="px-3 py-3.5">
                    {unit.warrantyLabel ? (
                      <StatusBadge tone="success" icon={ShieldIcon}>{unit.warrantyLabel}</StatusBadge>
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </td>
                  {prices ? (
                    <td className="px-5 py-3.5 text-end font-bold tabular-nums">{unit.partPrice != null ? formatEgp(unit.partPrice, locale) : "—"}</td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {prices ? <p className="m-0 border-t border-line bg-paper/50 px-5 py-3 text-[13px] text-ink-muted">{t("splitNote")}</p> : null}
    </Card>
  );
}
