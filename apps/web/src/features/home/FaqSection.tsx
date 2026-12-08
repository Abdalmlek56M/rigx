import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { FaqList, type FaqEntry } from "@/components/ui/FaqList";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { HelpIcon, WhatsAppIcon } from "@/components/ui/icons";
import { SectionHead } from "@/components/ui/SectionHead";

/** "الأسئلة الشائعة": a sticky wash panel (title, lead and the "still asking?" box with WhatsApp and all-FAQ links) beside the questions, first one open. */
export async function FaqSection({ entries, whatsAppHref }: { entries: FaqEntry[]; whatsAppHref: string | null }) {
  const t = await getTranslations("home.faq");
  if (entries.length === 0) return null;

  return (
    <section className="shell grid grid-cols-1 items-start gap-4 pb-8 pt-5 md:gap-5 md:pt-7 lg:grid-cols-[380px_minmax(0,1fr)]">
      <div className="flex flex-col gap-4 rounded-panel border border-line bg-wash p-5 shadow-soft md:p-6 lg:sticky lg:top-24">
        <SectionHead icon={<HelpIcon size={22} />} title={t("title")} hint={t("eyebrow")} />
        <p className="m-0 text-sm leading-7 text-ink-muted">{t("lead")}</p>

        <div className="flex flex-col gap-3 rounded-card bg-surface p-4 ring-1 ring-line">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-whatsapp text-white"><WhatsAppIcon size={20} /></span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <b className="text-[15px] text-ink">{t("askTitle")}</b>
              <p className="m-0 text-[13px] leading-6 text-ink-muted">{t("askBody")}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {whatsAppHref ? (
              <WhatsAppButton href={whatsAppHref}>{t("askWhatsApp")}</WhatsAppButton>
            ) : null}
            <ButtonLink href="/faq" variant="secondary" size="sm">{t("viewAll")}</ButtonLink>
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <FaqList entries={entries} defaultOpenFirst />
      </div>
    </section>
  );
}
