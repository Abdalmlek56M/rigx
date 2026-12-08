import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { DaysCountUp } from "./DaysCountUp";
import type { Battery } from "./warranty-battery";

/** The time left on a warranty: the days as a big figure (counting up once), beside a battery meter with its percentage. */
export function WarrantyBattery({ battery, days }: { battery: Battery; days: number | null }) {
  const t = useTranslations("account.warranties");
  const percent = Math.round(battery.charge * 100);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-[16px] bg-sunken px-4 py-3 ring-1 ring-line">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-xs font-semibold text-ink-muted">{t("batteryLabel")}</span>
        {days !== null ? <span className="type-figure whitespace-nowrap text-[24px] leading-tight"><DaysCountUp days={days} /></span> : null}
      </div>
      <div className="flex min-w-[170px] flex-1 items-center gap-3 sm:max-w-[260px]">
        <div
          role="meter"
          aria-label={t("batteryLabel")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          data-tone={battery.tone}
          className="battery w-full"
        >
          <div className="battery-fill" style={{ "--charge": battery.charge } as CSSProperties} />
        </div>
        <span dir="ltr" className="font-mono text-sm font-bold text-ink">{percent}%</span>
      </div>
    </div>
  );
}
