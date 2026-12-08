import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";
import {
  CaseIcon,
  ChevronStartIcon,
  CpuIcon,
  GaugeIcon,
  GpuIcon,
  HelpIcon,
  SearchIcon,
  ShieldIcon,
  SwapIcon,
  TruckIcon,
  WhatsAppIcon,
  WrenchIcon
} from "@/components/ui/icons";
import { Tilt } from "@/components/ui/Tilt";
import { Link } from "@/i18n/navigation";
import type { HeroShortcut } from "@/lib/storefront";

function ShortcutIcon({ iconKey }: { iconKey: string }) {
  switch (iconKey) {
    case "builds": return <CaseIcon size={21} />;
    case "builder": return <CpuIcon size={21} />;
    case "recommend": return <HelpIcon size={21} />;
    case "gpu": return <GpuIcon size={21} />;
    case "cpu": return <CpuIcon size={21} />;
    case "used": return <SwapIcon size={21} />;
    case "services": return <WrenchIcon size={21} />;
    case "warranty": return <ShieldIcon size={21} />;
    case "whatsapp": return <WhatsAppIcon size={21} />;
    default: return <SearchIcon size={21} />;
  }
}

/** One "اختر طريقك" tile on the dark hero: icon tile and arrow on top, the title and a short hint under them. */
function PathTile({ href, icon, title, body, accent = false }: { href: string; icon: ReactNode; title: string; body: string; accent?: boolean }) {
  const external = /^https?:\/\//.test(href);
  const classes = `path-tile group press relative flex h-full min-h-[112px] flex-col gap-2.5 overflow-hidden rounded-card border p-3.5 transition-[background-color,border-color,box-shadow] duration-200 sm:min-h-[150px] sm:p-4 ${
    accent
      ? "border-orange/45 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--orange)_22%,transparent),transparent_70%)] shadow-[0_18px_40px_-24px_var(--orange-glow)] hover:border-orange"
      : "border-line bg-surface/70 hover:border-orange/45 hover:bg-surface"
  }`;
  const content = (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-[13px] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none ${accent ? "bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]" : "icon-tile size-11 rounded-[13px]"}`}>{icon}</span>
        <span aria-hidden="true" className="path-arrow flex size-8 items-center justify-center rounded-full bg-sunken text-ink-muted ltr:-scale-x-100">
          <ChevronStartIcon size={16} />
        </span>
      </span>
      <span className="mt-auto flex min-w-0 flex-col gap-0.5">
        <b className="font-display text-[18px] leading-tight font-extrabold sm:text-[21px]">{title}</b>
        {body ? <span className="line-clamp-2 text-[13px] leading-relaxed text-ink-muted max-sm:hidden">{body}</span> : null}
      </span>
    </>
  );

  return (
    <Tilt className="h-full">
      {external ? (
        <a href={href} target="_blank" rel="noreferrer" className={classes}>{content}</a>
      ) : (
        <Link href={href} className={classes}>{content}</Link>
      )}
    </Tilt>
  );
}

/**
 * Home hero: a dark "forge" panel in both themes (a `data-theme="dark"` island, so every kit class inside reads the dark tokens).
 * The headline, the three main actions and the store's assurances on one side; the "اختر طريقك" tiles (editable from the admin's
 * homepage studio) on the other.
 */
export function Hero({ shortcuts }: { shortcuts?: HeroShortcut[] | null }) {
  const t = useTranslations("home.hero");
  const locale = useLocale();
  const isEn = locale === "en";

  const assurances = [
    { key: "warranty", icon: ShieldIcon, label: t("trust.warranty") },
    { key: "tested", icon: GaugeIcon, label: t("trust.tested") },
    { key: "shipping", icon: TruckIcon, label: t("trust.shipping") }
  ] as const;

  const tiles: HeroShortcut[] = shortcuts !== null && shortcuts !== undefined
    ? shortcuts.filter((s) => s.visible)
    : [
        { id: "part", visible: true, titleAr: t("paths.part.title"), titleEn: t("paths.part.title"), bodyAr: t("paths.part.body"), bodyEn: t("paths.part.body"), href: "/products", icon: "search", accent: false },
        { id: "build", visible: true, titleAr: t("paths.build.title"), titleEn: t("paths.build.title"), bodyAr: t("paths.build.body"), bodyEn: t("paths.build.body"), href: "/builds", icon: "builds", accent: false },
        { id: "builder", visible: true, titleAr: t("paths.builder.title"), titleEn: t("paths.builder.title"), bodyAr: t("paths.builder.body"), bodyEn: t("paths.builder.body"), href: "/builder", icon: "builder", accent: true },
        { id: "unsure", visible: true, titleAr: t("paths.unsure.title"), titleEn: t("paths.unsure.title"), bodyAr: t("paths.unsure.body"), bodyEn: t("paths.unsure.body"), href: "/#recommend", icon: "recommend", accent: false }
      ];

  return (
    <section className="shell pt-4 md:pt-6">
      <div data-theme="dark" className="bg-forge relative isolate overflow-hidden rounded-panel border border-line text-ink shadow-lift">
        <Atmosphere cover />
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 start-[18%] -z-10 size-[460px] rounded-full bg-orange/20 blur-[110px]" />
        <div className="grid items-center gap-8 px-4 pb-5 pt-7 sm:px-8 md:px-10 md:pb-10 md:pt-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12 lg:px-12 lg:py-14">
          <div className="flex min-w-0 flex-col gap-5 md:gap-6">
            <span className="inline-flex w-fit items-center gap-2.5 rounded-full bg-surface/70 px-3.5 py-1.5 text-[13px] font-medium text-ink-muted ring-1 ring-line backdrop-blur-md">
              <span aria-hidden="true" className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-orange opacity-70 motion-reduce:hidden" />
                <span className="relative size-2 rounded-full bg-orange" />
              </span>
              {t("eyebrow")}
            </span>
            <h1 className="m-0 type-hero-title">
              {t("title")} <span className="text-flame">{t("titleAccent")}</span>
            </h1>
            <p className="m-0 max-w-[52ch] text-[15px] leading-[1.85] text-ink-muted md:text-[17px]">{t("subtitle")}</p>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <ButtonLink href="/builder" variant="accent" icon={CpuIcon} className="h-12 px-6 text-[15px] max-sm:w-full">{t("build")}</ButtonLink>
              <ButtonLink href="/products" variant="secondary" icon={SearchIcon} className="h-12 px-6 text-[15px] max-sm:w-full">{t("browse")}</ButtonLink>
            </div>
            <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
              {assurances.map(({ key, icon: AssuranceIcon, label }) => (
                <li key={key} className="flex min-w-0 flex-col items-start gap-2 rounded-control bg-surface/55 p-2.5 ring-1 ring-line backdrop-blur-sm sm:flex-row sm:items-center sm:p-3">
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-orange-soft text-orange-text"><AssuranceIcon size={16} /></span>
                  <span className="text-xs leading-snug font-medium text-ink sm:text-[13px]">{label}</span>
                </li>
              ))}
            </ul>
          </div>

          {tiles.length > 0 ? (
            <nav aria-labelledby="hero-paths" className="flex min-w-0 flex-col gap-3 rounded-[24px] border border-line bg-surface/45 p-2.5 backdrop-blur-md sm:p-3.5">
              <span id="hero-paths" className="flex items-center gap-2 px-1.5 pt-1 text-[13px] font-semibold text-ink-muted">
                <span aria-hidden="true" className="h-px w-5 bg-orange" />
                {t("startHere")}
              </span>
              <div className={`grid items-stretch gap-2.5 ${tiles.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
                {tiles.map((tile) => (
                  <PathTile
                    key={tile.id}
                    href={tile.href}
                    icon={<ShortcutIcon iconKey={tile.icon} />}
                    title={(isEn && tile.titleEn ? tile.titleEn : tile.titleAr)}
                    body={(isEn && tile.bodyEn ? tile.bodyEn : tile.bodyAr) ?? ""}
                    accent={tile.accent}
                  />
                ))}
              </div>
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  );
}
