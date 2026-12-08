import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ClockIcon, InboxIcon, PencilIcon, UserIcon } from "@/components/ui/icons";
import { whatsAppUrl } from "@/lib/contact";

const STEPS = [
  { key: "received", icon: InboxIcon },
  { key: "review", icon: PencilIcon },
  { key: "account", icon: UserIcon }
] as const;

/** Beside the feedback form: what happens after sending (three numbered steps on a rail), then the faster ways to reach the shop. */
export async function FeedbackAside({ whatsApp }: { whatsApp: string | null }) {
  const t = await getTranslations("feedback.next");

  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-28">
      <section aria-labelledby="feedback-next-title" className="overflow-hidden rounded-panel border border-line bg-surface shadow-soft">
        <div className="flex items-center gap-3 border-b border-line bg-sunken/60 px-5 py-3.5">
          <span className="icon-tile" aria-hidden><ClockIcon size={20} /></span>
          <h2 id="feedback-next-title" className="m-0 type-section-title">{t("title")}</h2>
        </div>
        <ol className="m-0 flex list-none flex-col gap-1 p-3">
          {STEPS.map(({ key, icon: Icon }, index) => (
            <li key={key} className="relative flex items-start gap-3 rounded-[16px] px-2.5 py-2.5">
              {index < STEPS.length - 1 ? <span aria-hidden className="absolute start-[29px] top-[52px] -bottom-[12px] w-0.5 rounded-full bg-orange/25" /> : null}
              <span aria-hidden className="relative flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-orange-soft text-orange-text ring-1 ring-orange/25">
                <Icon size={18} />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 pt-0.5">
                <span className="font-mono text-[11px] font-bold text-orange-text">{String(index + 1).padStart(2, "0")}</span>
                <span className="text-sm font-semibold leading-6 text-ink">{t(key)}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section data-theme="dark" className="bg-forge flex flex-col gap-3 rounded-panel p-5 shadow-soft">
        <p className="m-0 type-section-title text-white">{t("faster")}</p>
        <div className="flex flex-wrap gap-2">
          {whatsApp ? <WhatsAppButton href={whatsAppUrl(whatsApp)} size="sm">{t("whatsApp")}</WhatsAppButton> : null}
          <ButtonLink href="/account/requests" variant="secondary" size="sm" icon={InboxIcon}>{t("requests")}</ButtonLink>
        </div>
      </section>
    </aside>
  );
}
