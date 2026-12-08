import type { Schemas } from "@rigx/api-client";
import { getTranslations } from "next-intl/server";
import { BuildCard } from "@/features/builds/BuildCard";
import { Rail } from "@/features/home/Rail";
import { Link } from "@/i18n/navigation";
import { CaseIcon } from "@/components/ui/icons";
import { SECTION_MORE_LINK } from "@/components/ui/SectionHead";

/** Other published builds at the bottom of a build page; hidden when there are none. */
export async function RelatedBuilds({ builds }: { builds: Schemas["AssemblyPublicView"][] }) {
  if (builds.length === 0) return null;
  const t = await getTranslations("build");

  return (
    <Rail
      title={t("relatedTitle")}
      icon={<CaseIcon size={22} />}
      arrowsOnMobile
      action={
        <Link href="/builds" className={SECTION_MORE_LINK}>
          {t("relatedMore")}
        </Link>
      }
    >
      {builds.map((build) => (
        <li key={build.code} className="w-[320px] shrink-0 self-start md:w-[372px]">
          <BuildCard build={build} />
        </li>
      ))}
    </Rail>
  );
}
