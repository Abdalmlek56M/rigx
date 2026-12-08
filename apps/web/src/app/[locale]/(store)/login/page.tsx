import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/ui/Logo";
import { CpuIcon, KeyIcon, ShieldIcon, SparkleIcon } from "@/components/ui/icons";
import { LoginFlow } from "@/features/auth/LoginFlow";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string | string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("title"), robots: { index: false } };
}

/**
 * Sign-in: split flagship hardware showcase on desktop (RIGX account value props on a dark studio panel beside the crisp LoginFlow card),
 * collapsing cleanly on mobile so the OTP / Google form stays immediately reachable above the fold.
 */
export default async function LoginPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [tHeader, tShowcase] = await Promise.all([
    getTranslations("header"),
    getTranslations("auth.showcase")
  ]);
  const { next } = await searchParams;

  const features = [
    { key: "otp", icon: KeyIcon, title: tShowcase("points.otpTitle"), body: tShowcase("points.otpBody") },
    { key: "warranty", icon: ShieldIcon, title: tShowcase("points.warrantyTitle"), body: tShowcase("points.warrantyBody") },
    { key: "builds", icon: CpuIcon, title: tShowcase("points.buildsTitle"), body: tShowcase("points.buildsBody") }
  ] as const;

  return (
    <div className="relative isolate flex min-h-[calc(100svh-7.5rem)] items-center overflow-hidden py-8 md:py-14">
      <Atmosphere cover />
      <div className="shell flex w-full flex-col items-center justify-center">
        <div className="mb-5 flex lg:hidden">
          <Link href="/" aria-label={tHeader("home")} className="press flex text-ink">
            <Logo width={132} />
          </Link>
        </div>

        <div className="grid w-full max-w-[980px] items-stretch gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,440px)]">
          <aside data-theme="dark" className="bg-forge relative hidden flex-col justify-between gap-8 overflow-hidden rounded-panel p-8 shadow-lift lg:flex xl:p-10">
            <div className="flex flex-col gap-5">
              <Link href="/" aria-label={tHeader("home")} className="press flex w-fit text-white">
                <Logo width={136} />
              </Link>
              <span className="type-eyebrow inline-flex w-fit items-center gap-1.5">
                <SparkleIcon size={13} />
                {tShowcase("eyebrow")}
              </span>
              <h2 className="m-0 type-page-title text-white">
                {tShowcase("headline")}
              </h2>
              <p className="m-0 text-[15px] leading-7 text-white/75">
                {tShowcase("lead")}
              </p>
            </div>

            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {features.map(({ key, icon: FeatureIcon, title, body }) => (
                <li key={key} className="flex items-start gap-3.5 rounded-[18px] bg-white/[0.06] p-3.5 ring-1 ring-white/10">
                  <span className="icon-tile" aria-hidden>
                    <FeatureIcon size={19} />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <b className="text-sm font-bold text-white">{title}</b>
                    <span className="text-xs leading-relaxed text-white/70">{body}</span>
                  </div>
                </li>
              ))}
            </ul>
          </aside>

          <Card padding="lg" className="mx-auto flex w-full max-w-[440px] flex-col justify-center shadow-lift lg:max-w-none">
            <LoginFlow next={Array.isArray(next) ? next[0] : next} />
          </Card>
        </div>
      </div>
    </div>
  );
}
