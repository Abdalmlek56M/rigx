"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { loginHref } from "@/features/auth/auth-rules";
import { signOut } from "@/features/auth/session-store";
import { useSession } from "@/features/auth/use-session";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { cardClass } from "@/components/ui/Card";
import { SkeletonRows } from "@/components/ui/Skeleton";
import { useTabIndicator } from "@/components/ui/use-tab-indicator";
import { BoxIcon, CaseIcon, DocumentIcon, HeartIcon, InboxIcon, LogoutIcon, MapPinIcon, ShieldIcon, UserIcon } from "@/components/ui/icons";
import { mediaUrl } from "@/lib/media";
import { ConfirmButton } from "./ConfirmButton";
import { ACCOUNT_NAV, isActiveNav } from "./account-labels";
import { initials } from "./profile-rules";

const NAV_ICONS = {
  orders: BoxIcon, favourites: HeartIcon, warranties: ShieldIcon, invoices: DocumentIcon, requests: InboxIcon, builds: CaseIcon, addresses: MapPinIcon, profile: UserIcon
} as const;

/** The frame of every account page: member identity banner, side nav (tabs on mobile), sign-out; sends signed-out visitors to sign-in. */
export function AccountShell({ children }: { children: ReactNode }) {
  const t = useTranslations("account");
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const activeLink = useRef<HTMLAnchorElement | null>(null);
  const navRow = useTabIndicator<HTMLElement>(ACCOUNT_NAV.find((item) => isActiveNav(item.href, pathname))?.href);

  useEffect(() => {
    if (session.status === "signedOut") router.replace(loginHref(pathname));
  }, [session.status, router, pathname]);

  // On a phone the tabs scroll sideways: bring the current page's tab into view.
  useEffect(() => {
    activeLink.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname, session.status]);

  async function leave() {
    await signOut();
    router.replace("/");
  }

  const user = session.status === "signedIn" ? session.user : null;

  return (
    <section className="shell scroll-mt-36 pb-16 pt-6 md:scroll-mt-24 md:pt-8">
      {/* Member card: a dark panel in both themes, like the other "command" headers (home hero, RIGX Builder). */}
      <div data-theme="dark" className="bg-forge relative isolate mb-5 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-panel border border-line px-5 py-5 text-ink shadow-lift md:px-7 md:py-6">
        <span aria-hidden="true" className="pointer-events-none absolute -top-20 end-[10%] -z-10 size-64 rounded-full bg-orange/20 blur-[90px]" />
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-flame text-lg font-bold text-white ring-4 ring-white/10">
            {user?.avatarStorageKey ? (
              // eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite
              <img src={mediaUrl(user.avatarStorageKey)} alt="" className="h-full w-full object-cover" />
            ) : user ? (
              <span aria-hidden="true">{initials(user.fullName || user.email)}</span>
            ) : (
              <UserIcon size={20} />
            )}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="m-0 truncate type-page-title">
              {user ? t("greeting", { name: user.fullName || user.email }) : <span aria-hidden="true" className="inline-block h-7 w-48 animate-pulse rounded-control bg-line" />}
            </h1>
            {user ? <span className="truncate font-mono text-xs text-ink-muted"><bdi dir="ltr">{user.email}</bdi></span> : null}
          </div>
        </div>
        {user ? (
          <div className="flex items-center gap-2">
            {!pathname.startsWith("/account/profile") ? (
              <Link
                href="/account/profile"
                className="press inline-flex h-10 items-center gap-1.5 rounded-full bg-white/8 px-4 text-[13px] font-semibold text-ink ring-1 ring-white/15 backdrop-blur transition-colors hover:bg-white/15"
              >
                <UserIcon size={14} />
                <span className="max-sm:hidden">{t("editProfile")}</span>
              </Link>
            ) : null}
            <ConfirmButton iconOnly label={t("signOut")} icon={LogoutIcon} onConfirm={() => void leave()} />
          </div>
        ) : null}
      </div>

      <div className="grid items-start gap-5 md:grid-cols-[240px_minmax(0,1fr)]">
        {/* Sticky on a wrapper: .tabs-slide sets its own position. */}
        <div className="min-w-0 md:sticky md:top-24">
          <nav
            ref={navRow} aria-label={t("navLabel")}
            className={cardClass({ padding: "sm", className: "tabs-slide tabs-bar flex-row gap-1 overflow-x-auto rounded-card p-1.5 [--ind-bg:var(--orange-soft)] [--ind-fg:var(--ink)] [scrollbar-width:none] md:flex-col md:overflow-visible md:p-2" })}
          >
            <span aria-hidden="true" className="tab-indicator" />
            {ACCOUNT_NAV.map((item) => {
              const active = isActiveNav(item.href, pathname);
              const NavIcon = NAV_ICONS[item.key];
              return (
                <Link
                  key={item.href} href={item.href} aria-current={active ? "page" : undefined} data-active={active} ref={active ? activeLink : undefined}
                  className={`relative flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-control px-2 text-sm font-semibold transition-colors ${active ? "" : "text-ink-muted hover:bg-sunken hover:text-ink"}`}
                >
                  <span aria-hidden="true" className={`flex size-8 items-center justify-center rounded-[10px] transition-colors ${active ? "bg-flame text-white" : "bg-sunken"}`}><NavIcon size={17} /></span>
                  {t(`nav.${item.key}`)}
                </Link>
              );
            })}
          </nav>
        </div>
        {/* Next scrolls the first element of a new account page into view; the margin keeps it below the sticky header (129 px on a phone, 79 px from md). */}
        <div className="min-w-0 *:scroll-mt-36 md:*:scroll-mt-24">{user ? children : <SkeletonRows rows={3} />}</div>
      </div>
    </section>
  );
}
