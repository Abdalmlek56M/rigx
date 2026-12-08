"use client";

import { useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { SelectField } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import { formatEgp } from "@/lib/format";
import type { Brand } from "../brands/brands-api";
import type { Category } from "../categories/categories-api";
import type { PartnerSource } from "../stock/use-partners";
import { CategorySelect } from "../stock/CategorySelect";
import { PartnerFields } from "../stock/PartnerFields";
import { BrandSelect } from "../stock/BrandSelect";
import { SpecFields } from "../stock/SpecFields";
import { WarrantyField } from "../stock/WarrantyField";
import { offeredPrices } from "../categories/category-rules";
import { ModelInput } from "./ModelInput";
import { dropPhotoCopy, lineDisplayName, lineMargin, lineTotal, pickModel, typeModel, type LineForm } from "./purchase-rules";
import { ChevronDownIcon, CloseIcon, CopyIcon, TrashIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "../kit/Button";

const checkbox = "flex min-h-11 items-center gap-2 text-sm font-bold";

/** One purchased line, organized into 3 clean visual zones (Identity -> Pricing & Margin -> Warranty, Partner & Specs). */
export function PurchaseLineCard({ line, index, tree, brands, partners, warrantyLabels, errors, missingFields, submitted, open, serialRepeated, focusSerial, onToggle, onChange, onRemove, onDuplicate, onScanNext, onBrandCreated }: {
  line: LineForm;
  index: number;
  tree: readonly Category[];
  brands: readonly Brand[];
  partners: PartnerSource | null;
  warrantyLabels: readonly string[] | null;
  errors: Record<string, string>;
  missingFields: readonly string[];
  submitted: boolean;
  open: boolean;
  serialRepeated: boolean;
  focusSerial: boolean;
  onToggle: () => void;
  onChange: (line: LineForm) => void;
  onRemove: (() => void) | null;
  onDuplicate: () => void;
  onScanNext: () => void;
  onBrandCreated?: (brand: Brand) => void;
}) {
  const t = useTranslations("admin.purchases.lines");
  const common = useTranslations("admin.purchases");
  const locale = useLocale();
  const panelId = useId();
  const set = (patch: Partial<LineForm>) => onChange({ ...line, ...patch });
  const field = (name: string) => `line${index}-${name}`;
  const errorFor = (name: string) =>
    errors[`lines.${index}.${name}`] ?? (submitted && missingFields.includes(name) ? common("required") : undefined);
  const isUsed = line.condition === "Used";
  const title = lineDisplayName(line, tree, t("lineTitle", { number: index + 1 }));
  const missing = missingFields.length > 0;
  const prices = offeredPrices(tree, line.categoryId || null);
  const margin = lineMargin(line);

  return (
    <li className={`flex flex-col gap-3 rounded-card border bg-paper/70 p-3.5 md:p-4 ${missing ? "border-error/45" : "border-line"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 flex min-w-0 flex-1 items-center">
          <button
            type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}
            className="flex min-h-10 min-w-0 items-center gap-2 rounded-control text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-carbon text-xs font-bold text-on-carbon">
              {index + 1}
            </span>
            <span dir="auto" className="truncate font-bold [unicode-bidi:isolate]">{title}</span>
            {missing ? <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-error" aria-hidden="true" /> : null}
            <span aria-hidden="true" className={`shrink-0 text-ink-muted transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}>
              <ChevronDownIcon size={18} />
            </span>
          </button>
        </h3>
        <span className="flex flex-wrap items-center gap-2 text-sm">
          {margin ? (
            <StatusBadge tone={margin.amount < 0 ? "danger" : "success"}>
              <span dir="ltr" className="tabular-nums">
                {margin.amount >= 0 ? "+" : ""}{formatEgp(margin.amount, locale)} ({t("marginPercent", { percent: margin.percent })})
              </span>
            </StatusBadge>
          ) : null}
          <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs">
            <span className="text-ink-muted">{t("lineTotal")}: </span>
            <b className="tabular-nums">{formatEgp(lineTotal(line), locale)}</b>
          </span>
          <Button size="sm" icon={CopyIcon} onClick={onDuplicate}>{t("duplicate")}</Button>
          {onRemove ? <Button size="sm" variant="danger" icon={TrashIcon} onClick={onRemove}>{t("remove")}</Button> : null}
        </span>
      </div>

      <div
        id={panelId} aria-hidden={!open} inert={!open}
        className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-3.5 pt-2">
            {/* Zone 1: Identity & Condition */}
            <div className="flex flex-col gap-2.5 rounded-card border border-line bg-surface p-3.5">
              <span className="text-xs font-bold text-orange-text">{t("zones.identity")}</span>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <CategorySelect tree={tree} name={field("categoryId")} value={line.categoryId} onChange={(categoryId) => set({ categoryId })} error={errorFor("categoryId")} />
                <div className="sm:col-span-2">
                  <ModelInput
                    name={field("modelName")} value={line.modelName} categoryId={line.categoryId} error={errorFor("modelName")}
                    onType={(text) => onChange(typeModel(line, text))} onPick={(suggestion) => onChange(pickModel(line, suggestion))}
                  />
                </div>
                <BrandSelect brands={brands} tree={tree} categoryId={line.categoryId} name={field("brandId")} value={line.brandId} onChange={(brandId) => set({ brandId })} error={errorFor("brandId")} onCreated={onBrandCreated} />
                <SelectField
                  label={t("condition")} name={field("condition")} value={line.condition} onChange={(condition) => set({ condition, ...(condition === "New" ? { serialNumber: "" } : {}) })} error={errorFor("condition")}
                  options={[{ value: "Used", label: t("used") }, { value: "New", label: t("new") }]}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {isUsed ? (
                  <TextField
                    label={t("serial")} name={field("serialNumber")} ltr value={line.serialNumber} onChange={(serialNumber) => set({ serialNumber })}
                    error={errorFor("serialNumber") ?? (serialRepeated ? t("serialRepeated") : undefined)} onEnter={onScanNext} autoFocus={focusSerial}
                  />
                ) : (
                  <TextField label={t("quantity")} name={field("quantity")} type="number" ltr value={line.quantity} onChange={(quantity) => set({ quantity })} error={errorFor("quantity")} />
                )}
              </div>
            </div>

            {/* Zone 2: Cost, Pricing & Margin */}
            <div className="flex flex-col gap-2.5 rounded-card border border-line bg-surface p-3.5">
              <span className="text-xs font-bold text-orange-text">{t("zones.pricing")}</span>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <TextField label={t("unitCost")} name={field("unitCost")} type="number" ltr value={line.unitCost} onChange={(unitCost) => set({ unitCost })} error={errorFor("unitCost")} />
                <TextField label={t("price")} name={field("price")} type="number" ltr value={line.price} onChange={(price) => set({ price })} error={errorFor("price")} />
                {prices.withBoard ? <TextField label={t("withBoardExtra")} name={field("withBoardExtra")} type="number" ltr value={line.withBoardExtra} onChange={(withBoardExtra) => set({ withBoardExtra })} error={errorFor("withBoardExtra")} /> : null}
                {prices.alone ? <TextField label={t("aloneExtra")} name={field("aloneExtra")} type="number" ltr value={line.aloneExtra} onChange={(aloneExtra) => set({ aloneExtra })} error={errorFor("aloneExtra")} /> : null}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                {prices.withBoard || prices.alone ? <p className="m-0 text-xs text-ink-muted">{t("priceHint")}</p> : <span />}
                {margin ? (
                  <p aria-live="polite" className={`m-0 inline-flex items-baseline gap-2 rounded-card border px-3 py-1 text-xs font-bold ${margin.amount < 0 ? "border-error/30 bg-error/12 text-error-text" : "border-success/30 bg-success/14 text-success"}`}>
                    <span>{t("margin")}:</span>
                    <b dir="ltr" className="tabular-nums">{formatEgp(margin.amount, locale)}</b>
                    <span dir="ltr">({t("marginPercent", { percent: margin.percent })})</span>
                  </p>
                ) : null}
              </div>
            </div>

            {line.copyPhotosFromItemId ? (
              <p role="status" className="m-0 flex flex-wrap items-center gap-2 rounded-control bg-orange-soft px-3 py-2 text-sm">
                <CopyIcon size={16} />
                <span className="font-bold">
                  {line.copySource ? t("copied", { code: line.copySource.code, count: line.copySource.photoCount }) : t("copiedSaved")}
                </span>
                <Button size="sm" variant="ghost" icon={CloseIcon} onClick={() => onChange(dropPhotoCopy(line))}>{t("dropPhotos")}</Button>
              </p>
            ) : null}

            {/* Zone 3: Warranty, Partner & Optional Specs */}
            <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-3.5">
              <span className="text-xs font-bold text-ink-muted">{t("zones.extras")}</span>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <WarrantyField name={field("warrantyLabel")} value={line.warrantyLabel} onChange={(warrantyLabel) => set({ warrantyLabel })} options={warrantyLabels} error={errorFor("warrantyLabel")} />
                <PartnerFields
                  source={partners} partnerId={line.partnerId} percent={line.partnerPercent} namePrefix={`line${index}-partner`}
                  onChange={(patch) => set({ ...(patch.partnerId !== undefined ? { partnerId: patch.partnerId } : {}), ...(patch.percent !== undefined ? { partnerPercent: patch.percent } : {}) })}
                  errors={{ partnerId: errorFor("partnerId"), percent: errorFor("partnerPercent") }}
                />
              </div>
              <SpecFields categoryId={line.categoryId} values={line.specs} onChange={(specs) => set({ specs })} namePrefix={field("spec")} error={errors[`lines.${index}.specs`]} />
              <div className="flex flex-wrap gap-x-6">
                <label className={checkbox}>
                  <input type="checkbox" checked={line.hasBox} onChange={(event) => set({ hasBox: event.target.checked })} className="h-5 w-5 accent-orange" />
                  {t("hasBox")}
                </label>
                <label className={checkbox}>
                  <input type="checkbox" checked={line.isHidden} onChange={(event) => set({ isHidden: event.target.checked })} className="h-5 w-5 accent-orange" />
                  {t("isHidden")}
                </label>
              </div>
              <TextAreaField label={t("internalNote")} name={field("internalNote")} value={line.internalNote} onChange={(internalNote) => set({ internalNote })} rows={2} maxLength={1000} error={errorFor("internalNote")} />
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
