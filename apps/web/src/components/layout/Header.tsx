import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CpuIcon, UserIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { AccountLink } from "@/features/auth/AccountLink";
import { CartButton } from "@/features/cart/CartButton";
import { NotificationBell } from "@/features/notifications/NotificationBell";
import type { StorefrontData } from "@/lib/storefront";
import { CategoriesMenu } from "./CategoriesMenu";
import { MobileMenu } from "./MobileMenu";
import { HEADER_ICON_BUTTON, HEADER_ICON_CLUSTER, NAV_LINKS } from "./nav-links";
import { SearchForm } from "./SearchForm";

/**
 * Sticky header: logo, the full navigation from xl, the search and the account and cart controls (with their names from xl;
 * theme and language live on the top strip). Between md and xl the navigation moves into the menu sheet. On phones the search
 * takes its own row.
 */
export function Header({ storefront }: { storefront: StorefrontData }) {
  const t = useTranslations("header");

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line/70 bg-surface/80 text-ink backdrop-blur-xl backdrop-saturate-150">
      <div className="shell flex flex-wrap items-center gap-x-4 gap-y-2.5 py-2.5 md:min-h-[76px] md:flex-nowrap md:gap-x-5 md:py-3">
        <MobileMenu categories={storefront.categories} englishEnabled={storefront.englishEnabled} />
        <Link href="/" aria-label={t("home")} className="press flex shrink-0 text-ink">
          <Logo width={108} />
        </Link>
        <nav aria-label={t("navLabel")} className="hidden items-center gap-x-0.5 rounded-full bg-sunken p-1 ring-1 ring-line xl:flex">
          <CategoriesMenu categories={storefront.categories} />
          {NAV_LINKS.map((link) =>
            link.emphasis ? (
              // The builder is the store's signature: a flame pill of its own at the end of the navigation rail.
              <Link
                key={link.key}
                href={link.href}
                className="press flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-flame px-4 text-[14.5px] font-semibold text-white shadow-[0_8px_18px_-10px_var(--orange-glow)] transition-[filter] hover:brightness-110"
              >
                <CpuIcon size={16} />
                {t(link.key)}
              </Link>
            ) : (
              <Link
                key={link.key}
                href={link.href}
                className="nav-link flex h-10 items-center whitespace-nowrap rounded-full px-3.5 text-[14.5px] font-medium text-ink-muted transition-[background-color,color,box-shadow] hover:bg-surface hover:text-ink hover:shadow-[0_1px_3px_rgba(10,14,27,0.08)]"
              >
                {t(link.key)}
              </Link>
            )
          )}
        </nav>
        <div className="order-last w-full min-w-0 md:order-none md:ms-auto md:w-auto md:max-w-[460px] md:flex-1">
          <SearchForm />
        </div>
        <div className={`ms-auto shrink-0 md:ms-0 ${HEADER_ICON_CLUSTER}`}>
          <NotificationBell />
          <AccountLink ariaLabel={t("account")} className={`${HEADER_ICON_BUTTON} hidden sm:flex xl:px-3`}>
            <UserIcon />
            <span className="hidden text-sm font-bold xl:inline">{t("account")}</span>
          </AccountLink>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
