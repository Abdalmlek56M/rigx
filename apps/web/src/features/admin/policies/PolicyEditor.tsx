"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { TextField } from "@/components/ui/TextField";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CheckIcon, EyeIcon, InfoIcon, SaveIcon, UploadIcon } from "@/components/ui/icons";
import { isConflict } from "@/lib/api/conflict";
import { PolicyBody } from "@/features/policies/PolicyBody";
import { ConfirmDialog } from "../kit/ConfirmDialog";
import { FormMessage } from "../kit/PageHeader";
import { useSubmit } from "../kit/use-submit";
import { publishPolicy, updatePolicy, type Policy } from "./policies-api";
import { PolicyBodyField } from "./PolicyBodyField";
import { PolicyStatusBadge } from "./PolicyStatusBadge";
import { policyForm, policyPublishable, policySavable, sameForm, toPolicyInput, type PolicyForm } from "./policy-rules";
import { Button } from "../kit/Button";

type EditorTab = "ar" | "en" | "preview";

function PreviewSheet({ title, text, dir }: { title: string; text: string; dir: "rtl" | "ltr" }) {
  const t = useTranslations("admin.policies");
  return (
    <section dir={dir} className="flex flex-col gap-3 rounded-card border border-line bg-paper/80 p-4">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
        <h3 className="m-0 text-base font-bold">{title.trim() || "—"}</h3>
        <span className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-ink-muted ring-1 ring-line">
          {dir === "rtl" ? "AR" : "EN"}
        </span>
      </div>
      {text.trim() === "" ? <p className="m-0 text-sm text-ink-muted">{t("previewEmpty")}</p> : <PolicyBody body={text} />}
    </section>
  );
}

/** Tabbed bilingual policy editor with live split-screen preview, readiness badges, save draft, and 1-click publish. */
export function PolicyEditor({ policy, onSaved, onStale }: { policy: Policy; onSaved: (policy: Policy) => void; onStale: () => void }) {
  const t = useTranslations("admin.policies");
  const submit = useSubmit();
  const [form, setForm] = useState<PolicyForm>(() => policyForm(policy));
  const [tab, setTab] = useState<EditorTab>("ar");
  const [confirming, setConfirming] = useState(false);
  const set = (patch: Partial<PolicyForm>) => setForm((current) => ({ ...current, ...patch }));
  const dirty = !sameForm(form, policyForm(policy));

  const arReady = form.titleAr.trim() !== "" && form.bodyAr.trim() !== "";
  const enReady = form.titleEn.trim() !== "" && form.bodyEn.trim() !== "";

  async function guarded(action: () => Promise<Policy>) {
    try {
      onSaved(await action());
    } catch (error) {
      if (isConflict(error)) onStale();
      throw error;
    }
  }

  const save = () => submit.run(() => guarded(() => updatePolicy(policy.id, toPolicyInput(form, policy.rowVersion))), t("saved"));
  const publish = () =>
    guarded(async () => {
      const saved = dirty ? await updatePolicy(policy.id, toPolicyInput(form, policy.rowVersion)) : policy;
      return publishPolicy(saved.id, saved.rowVersion);
    });

  return (
    <div className="flex flex-col gap-4">
      {/* Status & Language Readiness Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-paper/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <PolicyStatusBadge status={policy.status} />
          <span className="text-sm font-semibold tabular-nums text-ink-muted">{t("version", { version: policy.versionNumber })}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone={arReady ? "success" : "warning"} icon={arReady ? CheckIcon : undefined}>
            {arReady ? t("readyCheck.ar") : t("readyCheck.missingAr")}
          </StatusBadge>
          <StatusBadge tone={enReady ? "success" : "warning"} icon={enReady ? CheckIcon : undefined}>
            {enReady ? t("readyCheck.en") : t("readyCheck.missingEn")}
          </StatusBadge>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div role="tablist" className="flex flex-wrap gap-1.5 rounded-card border border-line bg-paper p-1.5">
        {(["ar", "en", "preview"] as const).map((mode) => {
          const selected = tab === mode;
          return (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(mode)}
              className={`flex min-h-10 flex-1 items-center justify-center gap-2 rounded-control px-3.5 text-sm font-bold transition-colors ${
                selected ? "bg-surface text-ink shadow-soft ring-1 ring-line" : "text-ink-muted hover:text-ink"
              }`}
            >
              {mode === "preview" ? <EyeIcon size={16} /> : null}
              <span>{t(`tabs.${mode}`)}</span>
            </button>
          );
        })}
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (policySavable(form)) void save();
        }}
      >
        <p className="m-0 flex items-start gap-2 rounded-control border border-line/80 bg-paper/70 px-3.5 py-2.5 text-xs leading-6 text-ink-muted">
          <span aria-hidden="true" className="mt-0.5 shrink-0 text-orange-text"><InfoIcon size={15} /></span>
          <span>{t("formatHelp")}</span>
        </p>

        {tab === "ar" ? (
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="flex flex-col gap-3.5">
              <TextField
                label={t("fields.titleAr")}
                name="titleAr"
                dir="rtl"
                value={form.titleAr}
                onChange={(titleAr) => set({ titleAr })}
                error={submit.errors.fields.titleAr}
                required
              />
              <PolicyBodyField
                label={t("fields.bodyAr")}
                name="bodyAr"
                dir="rtl"
                value={form.bodyAr}
                onChange={(bodyAr) => set({ bodyAr })}
                error={submit.errors.fields.bodyAr}
              />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-ink-muted">{t("livePreview")}</span>
              <PreviewSheet title={form.titleAr} text={form.bodyAr} dir="rtl" />
            </div>
          </div>
        ) : null}

        {tab === "en" ? (
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="flex flex-col gap-3.5">
              <TextField
                label={t("fields.titleEn")}
                name="titleEn"
                value={form.titleEn}
                onChange={(titleEn) => set({ titleEn })}
                ltr
                error={submit.errors.fields.titleEn}
                required
              />
              <PolicyBodyField
                label={t("fields.bodyEn")}
                name="bodyEn"
                dir="ltr"
                value={form.bodyEn}
                onChange={(bodyEn) => set({ bodyEn })}
                error={submit.errors.fields.bodyEn}
              />
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-ink-muted">{t("livePreview")}</span>
              <PreviewSheet title={form.titleEn} text={form.bodyEn} dir="ltr" />
            </div>
          </div>
        ) : null}

        {tab === "preview" ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <PreviewSheet title={form.titleAr} text={form.bodyAr} dir="rtl" />
            <PreviewSheet title={form.titleEn} text={form.bodyEn} dir="ltr" />
          </div>
        ) : null}

        <FormMessage message={submit.errors.general} />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-paper/60 px-4 py-3">
          <div className="flex flex-wrap gap-2">
            <Button type="submit" icon={SaveIcon} loading={submit.busy} disabled={!dirty || !policySavable(form)}>
              {t("save")}
            </Button>
            <Button
              variant="primary"
              icon={UploadIcon}
              disabled={submit.busy || !policyPublishable(form)}
              onClick={() => setConfirming(true)}
            >
              {t("publish")}
            </Button>
          </div>
          {!policyPublishable(form) ? <p className="m-0 text-xs text-ink-muted">{t("publishNeeds")}</p> : null}
        </div>
        {submit.dialog}
      </form>

      <ConfirmDialog
        open={confirming}
        title={t("publish")}
        body={t("publishBody")}
        confirmLabel={t("publish")}
        onClose={() => setConfirming(false)}
        onConfirm={() => submit.run(publish, t("published"))}
      />
    </div>
  );
}
