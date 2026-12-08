import { useLocale, useTranslations } from "next-intl";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { Link } from "@/i18n/navigation";
import { parseCondition } from "@/lib/condition";
import { formatEgp } from "@/lib/format";
import type { AdminDashboard, DashboardData } from "./dashboard-api";
import { Empty, Panel, PanelTable } from "./Panel";
import { BankIcon, BoltIcon, BoxIcon, CashIcon, EyeIcon, WalletIcon } from "@/components/ui/icons";
import { buttonClass, buttonIconSize } from "../kit/Button";
import { StockDot } from "@/components/ui/StockDot";

const cell = "border-t border-line px-2 py-2";

/** Parts customers asked to be told about ("notify me"), with how many are still waiting and whether it is in stock now. */
export function DemandPanel({ rows }: { rows: AdminDashboard["notifyMeDemand"] }) {
  const t = useTranslations("admin.dashboard.demand");
  return (
    <Panel title={t("title")} note={t("note")}>
      {rows.length ? (
        <PanelTable headers={[t("part"), t("waiting"), t("stock"), ""]}>
          {rows.map((row) => (
            <tr key={row.modelKey}>
              <td className={cell}><span dir="ltr">{row.modelName}</span></td>
              <td className={cell}>{t("customers", { count: row.open })}</td>
              <td className={cell}><StockDot available={row.availableNow} label={row.availableNow ? t("available") : t("missing")} /></td>
              <td className={`${cell} text-end`}>
                <Link href={`/admin/requests?type=NotifyMe&q=${encodeURIComponent(row.modelName)}`} className={buttonClass({ size: "sm" })}><EyeIcon size={buttonIconSize("sm")} />{t("open")}</Link>
              </td>
            </tr>
          ))}
        </PanelTable>
      ) : <Empty message={t("empty")} />}
    </Panel>
  );
}

/** Stock older than 30 days, oldest first, with what it cost. */
export function AgingPanel({ aging }: { aging: DashboardData["stockAging"] }) {
  const t = useTranslations("admin.dashboard.aging");
  const locale = useLocale();
  return (
    <Panel
      title={<>{t("title")} <span className="text-sm font-normal text-ink-muted">{t("summary", { count: aging.count, cost: formatEgp(aging.costTotal, locale) })}</span></>}
      action={<Link href="/admin/inventory" className={buttonClass({ size: "sm" })}><BoxIcon size={buttonIconSize("sm")} />{t("all")}</Link>}
    >
      {aging.oldest.length ? (
        <PanelTable headers={[t("code"), t("part"), t("condition"), t("days"), t("cost")]}>
          {aging.oldest.map((unit) => {
            const condition = parseCondition(unit.condition);
            return (
              <tr key={unit.unitId}>
                <td className={`${cell} font-mono text-xs`}><span dir="ltr">{unit.stockItemCode}</span></td>
                <td className={cell}><span dir="ltr">{unit.name}</span></td>
                <td className={cell}>{condition ? <ConditionBadge condition={condition} /> : unit.condition}</td>
                <td className={cell}>{t("daysValue", { count: unit.daysInStock })}</td>
                <td className={`${cell} whitespace-nowrap tabular-nums`}>{formatEgp(unit.cost, locale)}</td>
              </tr>
            );
          })}
        </PanelTable>
      ) : <Empty message={t("empty")} />}
    </Panel>
  );
}

/** Each partner's share earned this month. */
export function PartnersPanel({ rows }: { rows: DashboardData["partnerProfitsThisMonth"] }) {
  const t = useTranslations("admin.dashboard.partners");
  const locale = useLocale();
  return (
    <Panel title={t("title")}>
      {rows.length ? (
        <PanelTable headers={[t("partner"), t("earned")]}>
          {rows.map((row) => (
            <tr key={row.partnerId}>
              <td className={cell}>{row.name}</td>
              <td className={`${cell} whitespace-nowrap font-bold tabular-nums`}>{formatEgp(row.earned, locale)}</td>
            </tr>
          ))}
        </PanelTable>
      ) : <Empty message={t("empty")} />}
    </Panel>
  );
}

function vaultAppearance(name: string, index: number) {
  const lower = name.toLowerCase();
  if (lower.includes("insta")) return { icon: BoltIcon, badge: "bg-[#4f7dff]/15 text-[#4f7dff]", bar: "bg-[#4f7dff]" };
  if (lower.includes("بنك") || lower.includes("bank")) return { icon: BankIcon, badge: "bg-warning/15 text-warning", bar: "bg-warning" };
  if (lower.includes("محفظ") || lower.includes("wallet")) return { icon: WalletIcon, badge: "bg-orange/15 text-orange-text", bar: "bg-orange" };
  if (index === 0 || lower.includes("خزن") || lower.includes("cash")) return { icon: CashIcon, badge: "bg-success/15 text-success", bar: "bg-success" };
  return { icon: WalletIcon, badge: "bg-carbon/10 text-ink", bar: "bg-carbon" };
}

/** Visual financial vault cards for each cash drawer, InstaPay, e-wallet and bank account. */
export function AccountsPanel({ rows }: { rows: DashboardData["snapshot"]["accounts"] }) {
  const t = useTranslations("admin.dashboard.accounts");
  const locale = useLocale();
  const total = Math.max(1, rows.reduce((sum, row) => sum + Math.max(0, row.balance), 0));

  return (
    <Panel
      title={t("title")}
      action={<Link href="/admin/accounts" className={buttonClass({ size: "sm" })}><WalletIcon size={buttonIconSize("sm")} />{t("manage")}</Link>}
    >
      {rows.length ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {rows.map((row, index) => {
            const style = vaultAppearance(row.name, index);
            const VaultIcon = style.icon;
            const share = Math.round((Math.max(0, row.balance) / total) * 100);
            return (
              <div key={row.id} className="flex flex-col justify-between gap-2.5 rounded-card border border-line bg-paper/75 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-ink">{row.name}</span>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-control ${style.badge}`}>
                    <VaultIcon size={16} />
                  </span>
                </div>
                <strong className="text-lg font-bold tabular-nums text-ink">{formatEgp(row.balance, locale)}</strong>
                <div className="flex flex-col gap-1">
                  <span className="block h-1.5 overflow-hidden rounded-full bg-line">
                    <span className={`block h-full rounded-full ${style.bar}`} style={{ width: `${share}%` }} />
                  </span>
                  <span className="text-[11px] text-ink-muted">{t("share", { percent: share })}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : <Empty message={t("empty")} />}
    </Panel>
  );
}
