"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { POLICY_KINDS, type PolicySlug } from "@/features/policies/policy-body";
import { PolicyBody } from "@/features/policies/PolicyBody";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import { useLoad } from "@/lib/hooks/use-load";
import { Card, cardClass } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  CheckIcon,
  DocumentIcon,
  ExternalIcon,
  LockIcon,
  PencilIcon,
  PlusIcon,
  ShieldIcon,
  SwapIcon,
  TruckIcon,
  UndoIcon
} from "@/components/ui/icons";
import { Button } from "../kit/Button";
import { ErrorPanel, LoadingCard } from "../kit/LoadState";
import { FormMessage, PageHeader } from "../kit/PageHeader";
import { useToast } from "../kit/Toast";
import { toFormErrors } from "../kit/form-errors";
import { useReveal } from "../kit/use-reveal";
import { useUrlFilters } from "../kit/use-url-filters";
import { createPolicyVersion, fetchPolicies, updatePolicy } from "./policies-api";
import { PolicyEditor } from "./PolicyEditor";
import { PolicyHistory } from "./PolicyHistory";
import { kindSummary } from "./policy-rules";

const FILTERS = { kind: "" };

function PolicyKindIcon({ slug, size = 18 }: { slug: PolicySlug; size?: number }) {
  switch (slug) {
    case "shipping":
      return <TruckIcon size={size} />;
    case "returns":
      return <UndoIcon size={size} />;
    case "exchanges":
      return <SwapIcon size={size} />;
    case "warranty":
      return <ShieldIcon size={size} />;
    case "terms":
      return <DocumentIcon size={size} />;
    case "privacy":
      return <LockIcon size={size} />;
  }
}

/** ADM-POLICIES: executive policy management studio with status KPIs, semantic rail cards, live published reader, and tabbed bilingual editor. */
export function PoliciesScreen() {
  const t = useTranslations("admin.policies");
  const kindsText = useTranslations("policies.kinds");
  const locale = useLocale();
  const toast = useToast();
  const { values, set } = useUrlFilters(FILTERS);
  const { state, reload } = useLoad(fetchPolicies);
  const [starting, setStarting] = useState(false);
  const [readLang, setReadLang] = useState<"ar" | "en">("ar");
  const [error, setError] = useState<string | null>(null);

  const policies = state.status === "ready" ? state.data : [];
  const active = POLICY_KINDS.find((kind) => kind.slug === values.kind) ?? POLICY_KINDS[0];
  const summary = kindSummary(active.api, policies);
  const panelRef = useReveal<HTMLElement>(values.kind || null);

  const summaries = POLICY_KINDS.map((kind) => ({ kind, info: kindSummary(kind.api, policies) }));
  const publishedCount = summaries.filter((entry) => entry.info.published !== null).length;
  const draftCount = summaries.filter((entry) => entry.info.draft !== null).length;

  /** A new draft starts from the live text, so the owner edits instead of retyping. */
  async function startDraft() {
    setStarting(true);
    setError(null);
    try {
      const draft = await createPolicyVersion(active.api);
      if (summary.published) {
        const { titleAr, titleEn, bodyAr, bodyEn } = summary.published;
        await updatePolicy(draft.id, { titleAr, titleEn, bodyAr, bodyEn, rowVersion: draft.rowVersion });
      }
      toast(t("draftStarted"));
    } catch (failure) {
      setError(toFormErrors(failure, t("failed")).general ?? t("failed"));
    } finally {
      setStarting(false);
      reload();
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      {/* Top KPI Strip */}
      {state.status === "ready" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card padding="sm" className="flex-row items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-ink-muted">{t("stats.total")}</span>
              <span className="text-2xl font-bold tabular-nums">{POLICY_KINDS.length}</span>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-paper text-ink-muted ring-1 ring-line">
              <DocumentIcon size={20} />
            </span>
          </Card>
          <Card padding="sm" className="flex-row items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-ink-muted">{t("stats.published")}</span>
              <span className="text-2xl font-bold tabular-nums text-success">{publishedCount}</span>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-success/12 text-success">
              <CheckIcon size={20} />
            </span>
          </Card>
          <Card padding="sm" className="flex-row items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-ink-muted">{t("stats.drafts")}</span>
              <span className="text-2xl font-bold tabular-nums text-orange-text">{draftCount}</span>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-orange-soft text-orange-text">
              <PencilIcon size={20} />
            </span>
          </Card>
        </div>
      ) : null}

      {state.status === "error" ? (
        <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={reload} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
          {state.status === "loading" ? (
            <LoadingCard className="h-72" />
          ) : (
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0 lg:sticky lg:top-20">
              {summaries.map(({ kind, info }) => {
                const current = kind.slug === active.slug;
                return (
                  <li key={kind.slug}>
                    <button
                      type="button"
                      aria-current={current ? "true" : undefined}
                      onClick={() => set({ kind: kind.slug })}
                      className={`press flex w-full items-start gap-3 rounded-card border p-3.5 text-start transition-colors ${
                        current
                          ? "border-orange bg-orange-soft/65 shadow-soft"
                          : "border-line bg-surface hover:border-orange/50"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                          current ? "bg-orange text-on-orange" : "bg-paper text-orange-text ring-1 ring-line"
                        }`}
                      >
                        <PolicyKindIcon slug={kind.slug} size={18} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <span className="flex items-center justify-between gap-2">
                          <b className="truncate text-sm text-ink">{kindsText(kind.slug)}</b>
                          {info.published ? (
                            <StatusBadge tone="success">v{info.published.versionNumber}</StatusBadge>
                          ) : (
                            <StatusBadge tone="neutral">{t("notPublished")}</StatusBadge>
                          )}
                        </span>
                        {info.published ? (
                          <span className="text-xs text-ink-muted">
                            {formatDate(info.published.publishedAtUtc ?? info.published.updatedAtUtc, locale)}
                          </span>
                        ) : null}
                        {info.draft ? (
                          <span className="text-xs font-bold text-orange-text">
                            {t("draftWaiting", { version: info.draft.versionNumber })}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <section ref={panelRef} className={cardClass({ padding: "lg", className: "scroll-mt-20 gap-5" })}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-soft text-orange-text">
                  <PolicyKindIcon slug={active.slug} size={22} />
                </span>
                <div className="flex flex-col gap-0.5">
                  <h2 className="m-0 text-lg font-bold">{kindsText(active.slug)}</h2>
                  <span dir="ltr" className="font-mono text-xs text-ink-muted">/policies/{active.slug}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {summary.published ? (
                  <Link
                    href={`/policies/${active.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-line bg-paper px-3 text-xs font-bold text-ink transition-colors hover:border-orange/60 hover:text-orange-text"
                  >
                    <ExternalIcon size={14} />
                    {t("viewPublic")}
                  </Link>
                ) : null}
                {state.status === "ready" && !summary.draft ? (
                  <Button
                    variant="primary"
                    icon={summary.published ? PlusIcon : PencilIcon}
                    loading={starting}
                    onClick={() => void startDraft()}
                  >
                    {summary.published ? t("newVersion") : t("write")}
                  </Button>
                ) : null}
              </div>
            </div>

            <FormMessage message={error} />

            {state.status === "loading" ? (
              <LoadingCard className="h-64" />
            ) : summary.draft ? (
              <PolicyEditor
                key={`${summary.draft.id}-${summary.draft.rowVersion}`}
                policy={summary.draft}
                onSaved={reload}
                onStale={reload}
              />
            ) : summary.published ? (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-paper/70 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone="success" icon={CheckIcon}>{t("livePublished")}</StatusBadge>
                    <span className="text-xs text-ink-muted">{t("startFromPublished")}</span>
                  </div>
                  <div className="flex items-center gap-1 rounded-control border border-line bg-surface p-1">
                    {(["ar", "en"] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setReadLang(lang)}
                        className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold uppercase transition-colors ${
                          readLang === lang ? "surface-strong" : "text-ink-muted hover:text-ink"
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  dir={readLang === "ar" ? "rtl" : "ltr"}
                  className="flex flex-col gap-3 rounded-card border border-line bg-paper/65 p-5"
                >
                  <h3 className="m-0 border-b border-line pb-3 text-base font-bold">
                    {readLang === "ar" ? summary.published.titleAr : summary.published.titleEn}
                  </h3>
                  <PolicyBody body={readLang === "ar" ? summary.published.bodyAr : summary.published.bodyEn} />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-line bg-paper/60 p-6">
                <p className="m-0 text-sm text-ink-muted">{t("startFirst")}</p>
                <Button variant="primary" icon={PencilIcon} loading={starting} onClick={() => void startDraft()}>
                  {t("write")}
                </Button>
              </div>
            )}

            {state.status === "ready" ? <PolicyHistory versions={summary.versions} /> : null}
          </section>
        </div>
      )}
    </div>
  );
}
