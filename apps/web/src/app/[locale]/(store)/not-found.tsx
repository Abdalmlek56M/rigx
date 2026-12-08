import { useTranslations } from "next-intl";
import { ArrowEndIcon, BoxIcon, CpuIcon, GridIcon, LayersIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";

const LINKS = [
  { href: "/", key: "home", icon: GridIcon },
  { href: "/products", key: "allProducts", icon: BoxIcon },
  { href: "/builder", key: "builder", icon: CpuIcon },
  { href: "/builds", key: "builds", icon: LayersIcon }
] as const;

/** A missing page: a dark panel with a big 404, a short line and four quick ways back into the store. */
export default function NotFound() {
  const t = useTranslations("notFound");
  const tHeader = useTranslations("header");

  return (
    <div className="shell py-10 md:py-14">
      <section data-theme="dark" className="bg-forge overflow-hidden rounded-panel p-6 shadow-lift md:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col items-start gap-3">
            <span className="type-figure text-flame text-[88px] leading-none md:text-[120px]">404</span>
            <h1 className="m-0 type-page-title text-white">{t("title")}</h1>
            <p className="m-0 max-w-[46ch] text-[15px] leading-7 text-white/75">{t("lead")}</p>
          </div>
          <nav aria-label={t("goTo")} className="grid gap-3 sm:grid-cols-2">
            {LINKS.map(({ href, key, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                className="path-tile press flex items-center gap-3 rounded-[18px] bg-white/[0.06] p-4 ring-1 ring-white/10 transition-colors hover:bg-white/[0.11]"
              >
                <span className="icon-tile" aria-hidden><Icon size={20} /></span>
                <span className="min-w-0 flex-1 font-bold text-white">{key === "home" ? t("home") : tHeader(key)}</span>
                <span className="path-arrow text-white/60" aria-hidden><ArrowEndIcon size={18} /></span>
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </div>
  );
}
