"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronDownIcon } from "@/components/ui/icons";
import { SelectField } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import { ChipRadio, FormSection } from "@/features/checkout/form-parts";
import { usePosError, type SetForm } from "./pos-parts";
import { POS_USAGES, type PosField, type PosForm } from "./pos-rules";

export interface Governorate {
  code: string;
  name: string;
}

interface PosDeliveryProps {
  form: PosForm;
  set: SetForm;
  errors: readonly PosField[];
  governorates: readonly Governorate[];
  leadSources: readonly string[];
}

const METHODS = ["Pickup", "Delivery"] as const;

/** Handover method (store pickup vs shipping) plus a collapsible optional card for lead source, usage and notes. */
export function PosDelivery({ form, set, errors, governorates, leadSources }: PosDeliveryProps) {
  const t = useTranslations("admin.pos.fulfillment");
  const kinds = useTranslations("admin.orders.fulfillmentKinds");
  const address = useTranslations("checkout.fulfillment");
  const extras = useTranslations("checkout.extras");
  const error = usePosError(errors);
  const hasExtraValues = Boolean(form.leadSource || form.usage || form.notes.trim() || error("usageNote"));
  const [extrasOpen, setExtrasOpen] = useState(hasExtraValues);
  const showExtras = extrasOpen || Boolean(error("usageNote"));

  return (
    <>
      <FormSection title={t("title")}>
        <div role="radiogroup" aria-label={t("title")} className="flex flex-wrap gap-2">
          {METHODS.map((method) => (
            <ChipRadio key={method} name="pos-fulfillment" label={kinds(method)} selected={form.fulfillment === method} onSelect={() => set("fulfillment", method)} />
          ))}
        </div>
        {form.fulfillment === "Delivery" ? (
          <>
            {governorates.length === 0 ? <p role="status" className="m-0 text-sm font-bold text-error-text">{t("noRates")}</p> : null}
            <div className="grid gap-3.5 sm:grid-cols-2">
              <SelectField
                label={address("governorate")} name="governorate" value={form.governorate} onChange={(value) => set("governorate", value)} error={error("governorate")}
                options={[{ value: "", label: address("governoratePlaceholder") }, ...governorates.map((governorate) => ({ value: governorate.code, label: governorate.name }))]}
              />
              <TextField label={address("area")} name="area" value={form.area} onChange={(value) => set("area", value)} required error={error("area")} />
              <TextField label={address("street")} name="street" value={form.street} onChange={(value) => set("street", value)} required error={error("street")} />
              <TextField label={address("building")} name="building" value={form.building} onChange={(value) => set("building", value)} />
              <TextField label={address("landmark")} name="landmark" value={form.landmark} onChange={(value) => set("landmark", value)} />
              <div className="flex flex-col gap-1">
                <TextField label={t("deliveryFee")} name="deliveryFee" ltr value={form.deliveryFee} onChange={(value) => set("deliveryFee", value)} error={error("deliveryFee")} />
                <span className="text-xs text-ink-muted">{t("deliveryFeeHint")}</span>
              </div>
            </div>
          </>
        ) : null}
      </FormSection>

      <section className="flex flex-col rounded-card border border-line bg-surface">
        <button
          type="button" aria-expanded={showExtras} onClick={() => setExtrasOpen((open) => !open)}
          className="flex min-h-12 w-full items-center justify-between gap-3 px-5 py-3 text-start text-sm font-bold text-ink hover:bg-paper/60"
        >
          <span>{t("optionalMore")}</span>
          <span aria-hidden="true" className={`flex text-ink-muted transition-transform duration-200 ${showExtras ? "rotate-180" : ""}`}>
            <ChevronDownIcon size={18} />
          </span>
        </button>
        {showExtras ? (
          <div className="flex flex-col gap-4 border-t border-line p-5">
            {leadSources.length > 0 ? (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-ink-muted">{extras("leadSource")}</span>
                <div role="radiogroup" aria-label={extras("leadSource")} className="flex flex-wrap gap-2">
                  {leadSources.map((source) => (
                    <ChipRadio key={source} name="pos-leadSource" label={source} selected={form.leadSource === source} onSelect={() => set("leadSource", source)} onClear={() => set("leadSource", null)} />
                  ))}
                </div>
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-ink-muted">{extras("usage")}</span>
              <div role="radiogroup" aria-label={extras("usage")} className="flex flex-wrap gap-2">
                {POS_USAGES.map((usage) => (
                  <ChipRadio key={usage} name="pos-usage" label={extras(`usages.${usage}`)} selected={form.usage === usage} onSelect={() => set("usage", usage)} onClear={() => set("usage", null)} />
                ))}
              </div>
              {form.usage === "Other" ? <TextField label={extras("usageNote")} name="usageNote" value={form.usageNote} onChange={(value) => set("usageNote", value)} required error={error("usageNote")} /> : null}
            </div>
            <TextAreaField label={extras("notes")} name="notes" value={form.notes} onChange={(value) => set("notes", value)} />
          </div>
        ) : null}
      </section>
    </>
  );
}
