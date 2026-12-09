import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { CopyButton } from "@/components/ui/CopyButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { warrantyTone } from "@/components/ui/status-badge-rules";
import { ShieldIcon } from "@/components/ui/icons";
import { warrantyStatusKey } from "@/features/account/account-labels";
import { parseCondition } from "@/lib/condition";
import { formatDate } from "@/lib/format";
import { WarrantyBattery } from "./WarrantyBattery";
import { warrantyBattery } from "./warranty-battery";
import { daysLeftToShow } from "./warranty-query";

/** What both the public lookup and the account page know about a warranty. */
export interface WarrantyFacts {
  name: string;
  code: string;
  status: string;
  condition: string;
  buildCode?: string | null;
  label: string;
  startsAtUtc: string;
  endsAtUtc?: string | null;
  daysLeft?: number | null;
}

const SHIELD_TONES = {
  Active: "bg-success text-white shadow-[0_10px_24px_-10px_var(--success)]",
  Expired: "bg-white/10 text-ink-muted ring-1 ring-white/15",
  Void: "bg-error text-white"
} as const;

const GLOW_TONES = { Active: "bg-success/25", Expired: "bg-white/10", Void: "bg-error/25" } as const;

function Fact({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1 rounded-[14px] bg-sunken px-3 py-2.5 ring-1 ring-line ${wide ? "col-span-2" : ""}`}>
      <dt className="text-[11px] font-semibold text-ink-muted">{label}</dt>
      <dd className="m-0 flex min-w-0 items-center gap-1.5 text-sm font-bold text-ink">{children}</dd>
    </div>
  );
}

const SPAN_TONES = { Active: "from-success/70 to-success/15", Expired: "from-line to-line", Void: "from-error/60 to-error/15" } as const;

/** The covered period as one tile: the start on one side, the end on the other, joined by a line in the status colour. */
function Period({ from, until, tone }: { from: string; until: string | null; tone: keyof typeof SPAN_TONES }) {
  const t = useTranslations("account.warranties");
  return (
    <div className="flex items-center gap-3 rounded-[14px] bg-sunken px-3.5 py-2.5 ring-1 ring-line">
      <span className="flex shrink-0 flex-col gap-1">
        <span className="text-[11px] font-semibold text-ink-muted">{t("from")}</span>
        <b className="text-sm text-ink">{from}</b>
      </span>
      {until ? (
        <>
          <span aria-hidden="true" className={`h-1 min-w-6 flex-1 rounded-full bg-gradient-to-l rtl:bg-gradient-to-r ${SPAN_TONES[tone]}`} />
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-[11px] font-semibold text-ink-muted">{t("until")}</span>
            <b className="text-sm text-ink">{until}</b>
          </span>
        </>
      ) : null}
    </div>
  );
}

/**
 * A warranty as a certificate: a dark head with the shield in the status colour, the part and its status; the time left as a
 * battery with the days; the covered period from start to end; the facts (code with copy, condition, plan, build) as tiles, an
 * odd last tile taking the whole row; then the actions the page passes.
 * Used by the public warranty check and by "ضمان منتجاتي".
 */
export function WarrantyCertificate({ warranty, actions, headingLevel = "h3" }: { warranty: WarrantyFacts; actions?: ReactNode; headingLevel?: "h2" | "h3" }) {
  const t = useTranslations("account.warranties");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const status = warrantyStatusKey(warranty.status);
  const condition = parseCondition(warranty.condition);
  const battery = warrantyBattery(warranty.status, warranty.daysLeft ?? null, warranty.startsAtUtc, warranty.endsAtUtc ?? null);
  const days = daysLeftToShow(warranty.status, warranty.daysLeft ?? null);
  const Heading = headingLevel;
  const tone = status ?? "Expired";
  const facts = [
    {
      key: "code",
      label: t("code"),
      value: (
        <>
          <span dir="ltr" className="truncate font-mono">{warranty.code}</span>
          <CopyButton value={warranty.code} label={tCommon("copy")} copiedLabel={tCommon("copied")} />
        </>
      )
    },
    ...(condition ? [{ key: "condition", label: t("condition"), value: <ConditionBadge condition={condition} /> }] : []),
    { key: "plan", label: t("plan"), value: <bdi dir="auto">{warranty.label}</bdi> },
    ...(warranty.buildCode ? [{ key: "build", label: t("build"), value: <span dir="ltr" className="font-mono">{warranty.buildCode}</span> }] : [])
  ];

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-line bg-surface shadow-soft">
      <div data-theme="dark" className="bg-forge relative isolate flex items-center gap-3.5 overflow-hidden px-4 py-4 text-ink md:px-5">
        <span aria-hidden="true" className={`pointer-events-none absolute -top-16 -start-10 -z-10 size-44 rounded-full blur-[60px] ${GLOW_TONES[tone]}`} />
        <span aria-hidden="true" className={`flex size-12 shrink-0 items-center justify-center rounded-[15px] ${SHIELD_TONES[tone]}`}>
          <ShieldIcon size={24} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[11px] font-bold text-orange-text">{t("certificate")}</span>
          <Heading className="m-0 type-section-title"><bdi dir="auto">{warranty.name}</bdi></Heading>
        </div>
        {status ? <StatusBadge tone={warrantyTone(status)}>{t(`status.${status}`)}</StatusBadge> : null}
      </div>

      <div className="flex flex-1 flex-col gap-3.5 p-4 md:p-5">
        {battery ? <WarrantyBattery battery={battery} days={days} /> : null}
        <Period from={formatDate(warranty.startsAtUtc, locale)} until={warranty.endsAtUtc ? formatDate(warranty.endsAtUtc, locale) : null} tone={tone} />
        <dl className="m-0 grid grid-cols-2 gap-2">
          {facts.map((fact, index) => (
            <Fact key={fact.key} label={fact.label} wide={index === facts.length - 1 && facts.length % 2 === 1}>{fact.value}</Fact>
          ))}
        </dl>
        {actions ? <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-3.5">{actions}</div> : null}
      </div>
    </li>
  );
}
