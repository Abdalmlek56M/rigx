import { useLocale, useTranslations } from "next-intl";
import { categoryHref } from "@/components/layout/nav-links";
import { ArrowEndIcon, CpuIcon, GpuIcon, SparkleIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import type { HomeBanner } from "@/lib/storefront";

const GPU_SLUG = "graphics-cards";

const THEME_OVERLAY: Record<HomeBanner["theme"], string> = {
  obsidian: "from-[#090b10] via-[#090b10]/74 to-[#090b10]/20",
  flame: "from-[#1c0c06] via-[#170c08]/76 to-[#ff6a2b]/20",
  electric: "from-[#09111f] via-[#0c1526]/76 to-[#2563eb]/20"
};

/** Studio hardware campaign banners: renders owner-configured banners from Admin Homefront Studio (or the built-in RIGX defaults). */
export function PromoBanners({ banners: customBanners }: { banners?: HomeBanner[] | null }) {
  const t = useTranslations("home.campaigns");
  const locale = useLocale();
  const isEn = locale === "en";

  const defaults: HomeBanner[] = [
    {
      id: "gpu",
      visible: true,
      badgeAr: t("gpu.badge"),
      badgeEn: t("gpu.badge"),
      titleAr: t("gpu.title"),
      titleEn: t("gpu.title"),
      bodyAr: t("gpu.body"),
      bodyEn: t("gpu.body"),
      ctaAr: t("gpu.cta"),
      ctaEn: t("gpu.cta"),
      href: categoryHref(GPU_SLUG),
      imageUrl: "/banners/rigx-gpu-studio.jpg",
      theme: "obsidian"
    },
    {
      id: "rig",
      visible: true,
      badgeAr: t("rig.badge"),
      badgeEn: t("rig.badge"),
      titleAr: t("rig.title"),
      titleEn: t("rig.title"),
      bodyAr: t("rig.body"),
      bodyEn: t("rig.body"),
      ctaAr: t("rig.cta"),
      ctaEn: t("rig.cta"),
      href: "/builder",
      imageUrl: "/banners/rigx-cpu-mobo-studio.jpg",
      theme: "obsidian"
    }
  ];

  const items = (customBanners !== null && customBanners !== undefined ? customBanners : defaults).filter((b) => b.visible);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="studio-spotlights-heading" className="shell pt-5 md:pt-7">
      {/* The banners speak for themselves; their section title is for screen readers only, so no heading floats above them. */}
      <h2 id="studio-spotlights-heading" className="sr-only">{t("title")}</h2>
      <div className={`grid gap-4 md:gap-5 ${items.length === 1 ? "grid-cols-1" : "lg:grid-cols-2"}`}>
        {items.map((banner, index) => {
          const badge = (isEn && banner.badgeEn ? banner.badgeEn : banner.badgeAr);
          const title = (isEn && banner.titleEn ? banner.titleEn : banner.titleAr);
          const body = (isEn && banner.bodyEn ? banner.bodyEn : banner.bodyAr);
          const cta = (isEn && banner.ctaEn ? banner.ctaEn : banner.ctaAr);
          const external = /^https?:\/\//.test(banner.href);
          const BannerIcon = index === 0 ? GpuIcon : index === 1 ? CpuIcon : SparkleIcon;
          const cardClasses = "group relative isolate flex min-h-[250px] flex-col justify-end overflow-hidden rounded-panel border border-white/10 bg-[#0d1016] p-6 text-white shadow-lift transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange motion-reduce:transition-none sm:min-h-[280px] sm:p-8";

          const inner = (
            <>
              {banner.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element -- local studio asset or owner-configured banner image */
                <img
                  src={banner.imageUrl}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-85 transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                />
              ) : null}
              <div aria-hidden="true" className={`absolute inset-0 -z-10 bg-gradient-to-t ${THEME_OVERLAY[banner.theme]}`} />
              <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-16 -z-10 h-52 w-52 rounded-full bg-orange/20 opacity-70 blur-3xl transition-opacity duration-300 group-hover:opacity-100" />

              <div className="flex max-w-[48ch] flex-col gap-2.5">
                {badge ? (
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 py-1 pe-3.5 ps-1 text-[13px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md">
                    <span className="flex size-6 items-center justify-center rounded-full bg-flame"><BannerIcon size={13} /></span>
                    {badge}
                  </span>
                ) : null}
                <h3 className="m-0 type-page-title text-white">{title}</h3>
                {body ? <p className="m-0 max-w-[44ch] text-sm leading-relaxed text-white/80 sm:text-[15px]">{body}</p> : null}
                <span className="buy-sweep mt-2 inline-flex h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-semibold text-white">
                  {cta}
                  <ArrowEndIcon size={16} />
                </span>
              </div>
            </>
          );

          return external ? (
            <a key={banner.id} href={banner.href} target="_blank" rel="noreferrer" className={cardClasses}>{inner}</a>
          ) : (
            <Link key={banner.id} href={banner.href} className={cardClasses}>{inner}</Link>
          );
        })}
      </div>
    </section>
  );
}
