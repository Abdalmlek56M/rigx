import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorBlock } from "@/components/ui/ErrorBlock";
import { SECTION_PANEL, SectionHead } from "@/components/ui/SectionHead";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { DocumentIcon, SearchIcon, ShieldIcon, TagIcon, UserIcon } from "@/components/ui/icons";
import { lookupWarranty } from "@/features/warranty/load-warranty";
import { parseLookupQuery } from "@/features/warranty/warranty-query";
import { WarrantyResults } from "@/features/warranty/WarrantyResults";
import { WarrantySearchForm } from "@/features/warranty/WarrantySearchForm";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { fillTemplate, whatsAppNumber, whatsAppUrl } from "@/lib/contact";
import { loadStorefront } from "@/lib/storefront";
import { pageSeo } from "@/lib/seo/page-seo";

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "warranty" });
  const query = parseLookupQuery((await searchParams).q);
  const seo = await pageSeo(locale, "/warranty");
  return query ? { title: t("title"), ...seo, robots: { index: false } } : { title: t("title"), ...seo };
}

export default async function WarrantyPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("warranty");
  const query = parseLookupQuery((await searchParams).q);
  const [storefront, lookup] = await Promise.all([loadStorefront(), query ? lookupWarranty(query) : Promise.resolve(null)]);
  const number = whatsAppNumber(storefront.contactLinks);
  const helpText = fillTemplate(storefront.whatsAppTemplates.general, {}) || t("helpMessage");

  return (
    <section className="flex shell flex-col gap-5 pb-16 pt-5 md:pt-7">
      {/* The check itself is the page's header: a dark panel (both themes) with the title and the search. */}
      <div data-theme="dark" className="bg-forge relative isolate overflow-hidden rounded-panel border border-line px-5 py-8 text-ink shadow-lift md:px-10 md:py-12">
        <Atmosphere cover />
        <span aria-hidden="true" className="pointer-events-none absolute -top-24 start-1/2 -z-10 size-80 -translate-x-1/2 rounded-full bg-orange/20 blur-[110px]" />
        <div className="mx-auto flex max-w-[720px] flex-col items-center gap-5 text-center">
          <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-[18px] bg-flame text-white shadow-[0_14px_30px_-12px_var(--orange-glow)]">
            <ShieldIcon size={28} />
          </span>
          <div className="flex flex-col gap-2">
            <h1 className="m-0 type-page-title">{t("title")}</h1>
            <p className="m-0 text-[15px] leading-7 text-ink-muted">{t("subtitle")}</p>
          </div>
          <div className="w-full text-start">
            <WarrantySearchForm key={query} initial={query} />
          </div>
          <p className="m-0 flex flex-wrap items-center justify-center gap-1.5 text-[13px] text-ink-muted">
            <span aria-hidden="true" className="flex text-orange-text"><UserIcon size={14} /></span>
            {t.rich("accountNote", { link: (chunks) => <Link href="/account/warranties" className="font-semibold text-orange-text underline hover:text-orange-text-hover">{chunks}</Link> })}
          </p>
        </div>
      </div>

      {lookup === null ? null : (
        <section aria-live="polite" aria-labelledby="warranty-results" className={SECTION_PANEL}>
          <SectionHead id="warranty-results" icon={<SearchIcon size={22} />} title={t("resultsFor", { query })} />
          {lookup.status === "ok" ? (
            lookup.items.length === 0 ? (
              <EmptyState icon={ShieldIcon} title={t("empty")} />
            ) : (
              <WarrantyResults items={lookup.items} whatsApp={{ number, template: storefront.whatsAppTemplates.warranty }} />
            )
          ) : (
            <ErrorBlock message={t(lookup.status)} />
          )}
        </section>
      )}

      <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-3">
        <li className="flex items-start gap-3.5 rounded-card border border-line bg-surface p-4 shadow-soft md:p-5">
          <span aria-hidden="true" className="icon-tile"><TagIcon size={20} /></span>
          <b className="text-[15px] font-bold leading-7">{t("stickerNote")}</b>
        </li>
        <li className="flex items-center gap-3.5 rounded-card border border-line bg-surface p-4 shadow-soft md:p-5">
          <span aria-hidden="true" className="icon-tile"><DocumentIcon size={20} /></span>
          <ButtonLink href="/policies/warranty" variant="secondary" className="flex-1">{t("policy")}</ButtonLink>
        </li>
        {number ? (
          <li className="flex items-center gap-3.5 rounded-card border border-line bg-surface p-4 shadow-soft md:p-5">
            <span className="flex min-w-0 flex-1 flex-col gap-2">
              <b className="text-[15px] font-bold">{t("helpTitle")}</b>
              <WhatsAppButton href={whatsAppUrl(number, helpText)} variant="outline" className="w-full">{t("helpLink")}</WhatsAppButton>
            </span>
          </li>
        ) : null}
      </ul>
    </section>
  );
}
