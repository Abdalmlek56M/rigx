import { getLocale, getTranslations } from "next-intl/server";
import { ShieldIcon, WhatsAppIcon, WrenchIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { Platform, contactLinkProps, findLink } from "@/lib/contact";
import { formatEgp } from "@/lib/format";
import type { StorefrontData } from "@/lib/storefront";
import { LocaleSwitch } from "./LocaleSwitch";
import { STRIP_BUTTON } from "./nav-links";
import { ThemeToggle } from "./ThemeToggle";
import { TopBarTicker } from "./TopBarTicker";

/**
 * Slim graphite strip above the header: announcement ticker on the start side,
 * quick Warranty & Services links + WhatsApp + language + theme switches on the end side.
 */
export async function TopBar({ storefront }: { storefront: StorefrontData }) {
  const t = await getTranslations("topBar");
  const tFooter = await getTranslations("footer");
  const tHeader = await getTranslations("header");
  const locale = await getLocale();
  const freeShipping = storefront.checkout.freeShippingMinimum;
  const whatsApp = findLink(storefront.contactLinks, Platform.WhatsApp);
  const messages = [
    storefront.announcementText ?? t("defaultAnnouncement"),
    ...(storefront.whatsAppHours ? [t("whatsAppHours", { hours: storefront.whatsAppHours })] : []),
    ...(freeShipping !== null ? [t("freeShipping", { amount: formatEgp(freeShipping, locale) })] : []),
    ...(storefront.pickupEnabled ? [t("pickup")] : [])
  ];

  return (
    <div className="relative bg-chrome text-[13px] text-footer-text after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-[linear-gradient(90deg,transparent,var(--orange)_30%,var(--violet)_70%,transparent)] after:opacity-70">
      <div className="shell flex min-h-9 items-center justify-between gap-4">
        <TopBarTicker messages={messages} />
        <div className="flex shrink-0 items-center gap-0.5">
          <Link href="/warranty" className={`${STRIP_BUTTON} hidden md:inline-flex`}>
            <ShieldIcon size={14} />
            <span>{tFooter("warrantyLookup")}</span>
          </Link>
          <span aria-hidden="true" className="mx-1 hidden h-3.5 w-px bg-white/15 md:block" />
          <Link href="/services" className={`${STRIP_BUTTON} hidden md:inline-flex`}>
            <WrenchIcon size={14} />
            <span>{tHeader("services")}</span>
          </Link>
          {whatsApp ? (
            <>
              <span aria-hidden="true" className="mx-1 hidden h-3.5 w-px bg-white/15 md:block" />
              <a {...contactLinkProps(whatsApp)} aria-label={t("whatsAppAria")} className={STRIP_BUTTON}>
                <WhatsAppIcon size={15} />
                <span className="hidden sm:inline">{t("whatsApp")}</span>
              </a>
            </>
          ) : null}
          {storefront.englishEnabled ? (
            <>
              <span aria-hidden="true" className="mx-1 hidden h-3.5 w-px bg-white/15 lg:block" />
              <LocaleSwitch className="hidden lg:flex" />
            </>
          ) : null}
          <span aria-hidden="true" className="mx-1 hidden h-3.5 w-px bg-white/15 lg:block" />
          <ThemeToggle strip className="hidden lg:flex" />
        </div>
      </div>
    </div>
  );
}
