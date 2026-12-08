"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { useLoad } from "@/lib/hooks/use-load";
import { FilterSelect } from "../kit/FilterBar";
import { ErrorPanel, LoadingCard } from "../kit/LoadState";
import { PageHeader } from "../kit/PageHeader";
import { useUnsavedGuard } from "../kit/use-unsaved-guard";
import { useUrlFilters } from "../kit/use-url-filters";
import { BackupForm } from "./BackupForm";
import { ContactLinksForm } from "./ContactLinksForm";
import { ControlsForm } from "./ControlsForm";
import { HomefrontForm } from "./HomefrontForm";
import { InvoiceForm } from "./InvoiceForm";
import { LanguageForm } from "./LanguageForm";
import { LeadSourcesForm } from "./LeadSourcesForm";
import { PaymentForm } from "./PaymentForm";
import { ReviewsForm } from "./ReviewsForm";
import { SalesForm } from "./SalesForm";
import { fetchSettings, fetchShippingRates, type GovernorateRate, type SettingsView } from "./settings-api";
import { SETTINGS_FILTERS, SETTINGS_SECTIONS, settingsSection, type SectionProps, type SettingsSection } from "./settings-rules";
import { DirtyReportContext, SectionIconContext } from "./SectionForm";
import {
  BroadcastIcon, CartIcon, DatabaseIcon, DocumentIcon, GearIcon, GlobeIcon, GridIcon, ImagePlaceholderIcon, InfoIcon, LinkIcon, ShieldIcon,
  StarIcon, TruckIcon, WalletIcon, WhatsAppIcon
} from "@/components/ui/icons";
import { ShippingForm } from "./ShippingForm";
import { StoreInfoForm } from "./StoreInfoForm";
import { WarrantyForm } from "./WarrantyForm";
import { WatermarkForm } from "./WatermarkForm";
import { WhatsAppForm } from "./WhatsAppForm";

/** Each section's icon, shared by the side list and the head of its form. */
const SECTION_ICONS: Record<SettingsSection, typeof GearIcon> = {
  "store-info": InfoIcon, homefront: GridIcon, "contact-links": LinkIcon, shipping: TruckIcon, payment: WalletIcon, controls: GearIcon,
  "whatsapp-templates": WhatsAppIcon, reviews: StarIcon, language: GlobeIcon, invoice: DocumentIcon, "lead-sources": BroadcastIcon,
  "warranty-options": ShieldIcon, sales: CartIcon, watermark: ImagePlaceholderIcon, backup: DatabaseIcon
};

/** The one settings load: all sections and the governorate names the shipping groups need. */
async function loadSettings() {
  const [view, rates] = await Promise.all([fetchSettings(), fetchShippingRates()]);
  return { view, rates };
}

function SectionBody({ section, view, rates, onSaved, onStale }: SectionProps & {
  section: SettingsSection;
  rates: readonly GovernorateRate[];
}) {
  const props = { view, onSaved, onStale };
  switch (section) {
    case "store-info": return <StoreInfoForm {...props} />;
    case "homefront": return <HomefrontForm {...props} />;
    case "contact-links": return <ContactLinksForm {...props} />;
    case "shipping": return <ShippingForm {...props} rates={rates} />;
    case "payment": return <PaymentForm {...props} />;
    case "controls": return <ControlsForm {...props} />;
    case "whatsapp-templates": return <WhatsAppForm {...props} />;
    case "reviews": return <ReviewsForm {...props} />;
    case "language": return <LanguageForm {...props} />;
    case "invoice": return <InvoiceForm {...props} />;
    case "lead-sources": return <LeadSourcesForm {...props} />;
    case "warranty-options": return <WarrantyForm {...props} />;
    case "sales": return <SalesForm {...props} />;
    case "watermark": return <WatermarkForm {...props} />;
    case "backup": return <BackupForm {...props} />;
    default: return null;
  }
}

/** ADM-Settings: one section at a time from the side list (a select on phones), each form saving on its own. */
export function SettingsScreen() {
  const t = useTranslations("admin.settings");
  const { values, set } = useUrlFilters(SETTINGS_FILTERS);
  const section = settingsSection(values.section);
  const load = useCallback(() => loadSettings(), []);
  const { state, reload } = useLoad(load);
  const [saved, setSaved] = useState<SettingsView | null>(null);
  const [generation, setGeneration] = useState(0);
  const [dirty, setDirty] = useState(false);
  const { dialog, guard } = useUnsavedGuard(dirty);
  const choose = (next: string) => guard(() => set({ section: next }));
  const view = saved ?? (state.status === "ready" ? state.data.view : null);

  const onSaved = (next: SettingsView) => setSaved(next);
  const onStale = () => {
    setSaved(null);
    setGeneration((current) => current + 1);
    reload();
  };
  const SectionIcon = SECTION_ICONS[section];
  const options = SETTINGS_SECTIONS.map((key) => ({ value: key, label: t(`sections.${key}`) }));

  return (
    <>
      {dialog}
      <PageHeader title={t("title")} />
      <div className="rounded-card border border-line bg-surface p-3 shadow-soft lg:hidden [&_select]:w-full">
        <FilterSelect titled label={t("sectionsLabel")} value={section} onChange={choose} options={options} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[244px_minmax(0,1fr)] lg:items-start">
        <nav aria-label={t("sectionsLabel")} className="hidden flex-col gap-0.5 rounded-card border border-line bg-surface p-2 shadow-soft lg:sticky lg:top-20 lg:flex">
          {SETTINGS_SECTIONS.map((key) => {
            const Icon = SECTION_ICONS[key];
            const current = key === section;
            return (
              <button
                key={key} type="button" aria-current={current ? "page" : undefined}
                onClick={() => choose(key)}
                className={`group flex h-10 items-center gap-2.5 rounded-control px-2.5 text-start text-sm font-bold transition-colors ${current ? "bg-carbon text-on-carbon shadow-soft" : "text-ink-muted hover:bg-paper hover:text-ink"}`}
              >
                <span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-[8px] transition-colors ${current ? "bg-orange text-on-orange" : "bg-sunken group-hover:text-orange-text"}`}>
                  <Icon size={15} />
                </span>
                <span className="min-w-0 truncate">{t(`sections.${key}`)}</span>
              </button>
            );
          })}
        </nav>

        <div className="min-w-0">
          {state.status === "error" ? (
            <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={reload} />
          ) : view ? (
            <section key={`${section}-${generation}`} className="swap-in min-w-0 rounded-card border border-line bg-surface p-5 shadow-soft md:p-6">
              <DirtyReportContext.Provider value={setDirty}>
                <SectionIconContext.Provider value={<SectionIcon size={19} />}>
                  <SectionBody section={section} view={view} rates={state.status === "ready" ? state.data.rates.governorates : []} onSaved={onSaved} onStale={onStale} />
                </SectionIconContext.Provider>
              </DirtyReportContext.Provider>
            </section>
          ) : (
            <LoadingCard className="h-64" />
          )}
        </div>
      </div>
    </>
  );
}
