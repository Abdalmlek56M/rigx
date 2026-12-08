import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/ui/Logo";
import { ChevronStartIcon, ClockIcon, CpuIcon, MailIcon, PhoneIcon, ShieldIcon, WhatsAppIcon } from "@/components/ui/icons";
import { publishedPolicySlugs } from "@/features/policies/published-policies";
import { Platform, SOCIAL_PLATFORMS, contactLinkProps, displayPhone, distinctPhone, findLink } from "@/lib/contact";
import type { StorefrontData } from "@/lib/storefront";
import { PlatformIcon } from "./PlatformIcon";

const linkClass = "flex min-h-11 w-fit items-center text-sm text-footer-text transition-[color,transform] hover:text-on-carbon hover:-translate-x-0.5 ltr:hover:translate-x-0.5 md:min-h-9";
const headingClass = "m-0 font-display text-lg font-extrabold text-on-carbon";
const contactRow = "group flex min-h-11 items-start gap-3 text-sm text-footer-text transition-colors hover:text-on-carbon";
const contactIcon = "flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-white/[0.06] text-on-carbon ring-1 ring-white/10 transition-colors group-hover:bg-orange group-hover:text-white group-hover:ring-orange";
const staticIcon = "flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-white/[0.06] text-orange ring-1 ring-white/10";
const quickTile = "group press flex items-center gap-4 rounded-card border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-[background-color,border-color] hover:border-white/20 hover:bg-white/[0.07] md:p-5";
const quickIcon = "flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-flame text-white shadow-[0_10px_24px_-12px_var(--orange-glow)]";
const contactLabel = "text-[12px] leading-5 text-footer-text";
const contactValue = "block min-w-0 text-sm font-semibold text-on-carbon";

/** Dark footer (both themes): brand, shop links, help (published policies + warranty + FAQ), structured contact + address & hours rows. */
export async function Footer({ storefront }: { storefront: StorefrontData }) {
  const [t, th, tp, policies] = await Promise.all([getTranslations("footer"), getTranslations("header"), getTranslations("policies.kinds"), publishedPolicySlugs()]);
  // WhatsApp has its own tile on top of the footer, so the social icons and the contact list skip it (one number, one entry).
  const social = storefront.contactLinks.filter(
    (l) => l.showOnSite && l.platform !== Platform.WhatsApp && (SOCIAL_PLATFORMS as readonly string[]).includes(l.platform)
  );
  const whatsApp = findLink(storefront.contactLinks, Platform.WhatsApp);
  const phone = distinctPhone(storefront.contactLinks);

  const shop = [
    { href: "/products", label: t("allProducts") },
    { href: "/products?condition=New", label: t("shop.new") },
    { href: "/products?condition=Used", label: t("shop.used") },
    { href: "/builds", label: t("shop.builds") },
    { href: "/builder", label: t("shop.builder") },
    { href: "/services", label: t("shop.services") },
    { href: "/customer-builds", label: t("shop.customerBuilds") }
  ];
  const help = [
    ...policies.map((slug) => ({ href: `/policies/${slug}`, label: tp(slug) })),
    { href: "/warranty", label: t("warrantyLookup") },
    { href: "/faq", label: t("faq") },
    { href: "/feedback", label: t("feedback") }
  ];

  // Three ways to get help or start, on top of the footer: build a PC, check a warranty, talk on WhatsApp.
  const quick = [
    { key: "builder", href: "/builder", icon: <CpuIcon size={22} />, title: t("shop.builder"), hint: th("mobileBuilderHint") },
    { key: "warranty", href: "/warranty", icon: <ShieldIcon size={22} />, title: t("warrantyLookup"), hint: th("mobileWarrantyHint") }
  ];

  return (
    <footer className="relative isolate mt-20 overflow-hidden bg-chrome text-footer-text">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(45%_70%_at_100%_0%,rgba(255,90,31,0.16),transparent_62%),radial-gradient(40%_70%_at_0%_100%,rgba(106,92,255,0.16),transparent_62%)]"
      />
      <div aria-hidden="true" className="h-px bg-[linear-gradient(90deg,transparent,var(--orange)_30%,var(--violet)_70%,transparent)] opacity-70" />
      <div className="shell grid gap-3 pt-12 md:grid-cols-3">
        {quick.map((item) => (
          <Link key={item.key} href={item.href} className={quickTile}>
            <span aria-hidden="true" className={quickIcon}>{item.icon}</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-display text-xl font-extrabold leading-tight text-on-carbon">{item.title}</span>
              <span className="truncate text-[13px] text-footer-text">{item.hint}</span>
            </span>
            <span aria-hidden="true" className="flex text-footer-text transition-transform group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1"><ChevronStartIcon size={18} /></span>
          </Link>
        ))}
        {whatsApp ? (
          <a {...contactLinkProps(whatsApp)} className={quickTile}>
            <span aria-hidden="true" className={`${quickIcon} bg-whatsapp bg-none`}><WhatsAppIcon size={22} /></span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-display text-xl font-extrabold leading-tight text-on-carbon">{t("platforms.WhatsApp")}</span>
              <span dir="ltr" className="truncate text-start text-[13px] text-footer-text">{displayPhone(whatsApp.value)}</span>
            </span>
            <span aria-hidden="true" className="flex text-footer-text transition-transform group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1"><ChevronStartIcon size={18} /></span>
          </a>
        ) : null}
      </div>
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 pb-10 pt-12 lg:grid-cols-[1.45fr_1fr_1fr_1.4fr] lg:gap-12">
        <div className="col-span-2 flex flex-col gap-4 lg:col-span-1">
          <Link href="/" aria-label="RIGX" className="flex self-start text-on-carbon">
            <Logo width={132} />
          </Link>
          <p className="m-0 max-w-[32ch] text-sm leading-[1.8]">{t("tagline")}</p>
          {social.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {social.map((link) => (
                <a
                  key={link.platform}
                  {...contactLinkProps(link)}
                  aria-label={t(`platforms.${link.platform as (typeof SOCIAL_PLATFORMS)[number]}`)}
                  className="press flex h-11 w-11 items-center justify-center rounded-full border border-footer-line text-on-carbon transition-colors hover:border-orange hover:text-orange"
                >
                  <PlatformIcon platform={link.platform} />
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <nav aria-labelledby="footer-shop" className="flex flex-col gap-1">
          <h2 id="footer-shop" className={`${headingClass} mb-2`}>{t("shop.title")}</h2>
          {shop.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>{item.label}</Link>
          ))}
        </nav>

        <nav aria-labelledby="footer-help" className="flex flex-col gap-1">
          <h2 id="footer-help" className={`${headingClass} mb-2`}>{t("help")}</h2>
          {help.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>{item.label}</Link>
          ))}
        </nav>

        <div className="col-span-2 flex flex-col gap-1 lg:col-span-1">
          <h2 className={`${headingClass} mb-2`}>{t("contact")}</h2>
          <dl className="m-0 flex flex-col gap-2">
            {phone ? (
              <div>
                <dt className="sr-only">{t("phone")}</dt>
                <dd className="m-0">
                  <a {...contactLinkProps(phone)} className={contactRow}>
                    <span className={contactIcon}><PhoneIcon size={18} /></span>
                    <span className="flex min-w-0 flex-col">
                      <span className={contactLabel}>{t("phone")}</span>
                      <span dir="ltr" className={`${contactValue} truncate text-start font-mono`}>{displayPhone(phone.value)}</span>
                    </span>
                  </a>
                </dd>
              </div>
            ) : null}
            {storefront.email ? (
              <div>
                <dt className="sr-only">{t("email")}</dt>
                <dd className="m-0">
                  <a href={`mailto:${storefront.email}`} className={contactRow}>
                    <span className={contactIcon}><MailIcon size={18} /></span>
                    <span className="flex min-w-0 flex-col">
                      <span className={contactLabel}>{t("email")}</span>
                      <span dir="ltr" title={storefront.email} className={`${contactValue} truncate text-start [overflow-wrap:normal]`}>{storefront.email}</span>
                    </span>
                  </a>
                </dd>
              </div>
            ) : null}

            {storefront.whatsAppHours ? (
              <div className="flex items-start gap-3 pt-0.5">
                <span aria-hidden="true" className={staticIcon}><ClockIcon size={18} /></span>
                <div className="flex min-w-0 flex-col">
                  <dt className={contactLabel}>{t("hours")}</dt>
                  <dd className={`m-0 text-xs leading-6 text-on-carbon/90`}>{storefront.whatsAppHours}</dd>
                </div>
              </div>
            ) : null}
          </dl>
        </div>
      </div>
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-footer-line pb-28 pt-5 text-xs md:pb-24">
          <span>{t("copyright", { year: new Date().getFullYear() })}</span>
          {storefront.domain ? <span className="ltr-text font-mono text-[13px]">{storefront.domain}</span> : null}
        </div>
      </div>
    </footer>
  );
}
