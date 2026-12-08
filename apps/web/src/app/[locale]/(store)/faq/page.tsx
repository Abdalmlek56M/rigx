import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/seo/JsonLd";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { HelpIcon, WhatsAppIcon } from "@/components/ui/icons";
import { FaqExplorer } from "@/features/faq/FaqExplorer";
import { loadFaqPage } from "@/features/faq/load-faq-page";
import { routing } from "@/i18n/routing";
import { fillTemplate, whatsAppNumber, whatsAppUrl } from "@/lib/contact";
import { loadStorefront } from "@/lib/storefront";
import { pageSeo } from "@/lib/seo/page-seo";
import { faqJsonLd } from "@/lib/seo/structured-data";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "faq" });
  return { title: t("title"), ...(await pageSeo(locale, "/faq")) };
}

export default async function FaqPage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("faq");
  const [groups, storefront] = await Promise.all([loadFaqPage(locale === "en"), loadStorefront()]);
  const number = whatsAppNumber(storefront.contactLinks);
  const text = fillTemplate(storefront.whatsAppTemplates.general, {}) || t("moreMessage");

  return (
    <div className="shell mx-auto flex max-w-[900px] flex-col gap-5 pb-16">
      <PageHeader contained={false} title={t("title")} lead={t("subtitle")} icon={HelpIcon} />
      {groups.length > 0 ? <JsonLd data={faqJsonLd(groups.flatMap((group) => group.entries))} /> : null}
      <FaqExplorer groups={groups} />
      {number ? (
        <Card title={t("moreTitle")} icon={WhatsAppIcon} padding="md" className="accent-panel gap-3">
          <p className="m-0 text-sm text-ink-muted">{t("moreBody")}</p>
          <WhatsAppButton href={whatsAppUrl(number, text)} className="self-start">{t("moreLink")}</WhatsAppButton>
        </Card>
      ) : null}
    </div>
  );
}
