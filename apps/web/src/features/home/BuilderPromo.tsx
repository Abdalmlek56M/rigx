import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHead } from "@/components/ui/SectionHead";
import { ArrowEndIcon, BoardIcon, CheckIcon, CpuIcon, GpuIcon, PlusIcon, PowerIcon, RamIcon, StorageIcon } from "@/components/ui/icons";

/** A build sheet in miniature: the first two slots already chosen, the rest waiting. Decoration only. */
const SLOTS = [
  { name: "CPU", icon: CpuIcon, done: true },
  { name: "MB", icon: BoardIcon, done: true },
  { name: "GPU", icon: GpuIcon, done: false },
  { name: "RAM", icon: RamIcon, done: false },
  { name: "SSD", icon: StorageIcon, done: false },
  { name: "PSU", icon: PowerIcon, done: false }
] as const;

/** "RIGX Builder" beside the recommend card: a dark forge panel (both themes) with a miniature build sheet and the way in. */
export function BuilderPromo() {
  const t = useTranslations("home.builderPromo");
  return (
    <section data-theme="dark" className="bg-forge relative isolate flex flex-1 basis-[420px] flex-col gap-5 overflow-hidden rounded-panel border border-line p-5 text-ink shadow-lift md:p-7">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -end-16 -z-10 size-72 rounded-full bg-violet/25 blur-[90px]" />
      <SectionHead icon={<CpuIcon size={22} />} title={t("title")} hint={t("eyebrow")} />
      <p className="m-0 max-w-[56ch] text-[15px] leading-[1.8] text-ink-muted">{t("body")}</p>
      <ul aria-hidden="true" className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:gap-2.5">
        {SLOTS.map(({ name, icon: SlotIcon, done }) => (
          <li
            key={name}
            dir="ltr"
            className={`flex items-center justify-between gap-2 rounded-[14px] px-2.5 py-2.5 text-xs font-semibold sm:px-3 ${
              done ? "bg-surface/80 text-ink ring-1 ring-orange/40" : "border border-dashed border-line bg-surface/30 text-ink-muted"
            }`}
          >
            <span className="flex items-center gap-2">
              <span className={`flex size-7 items-center justify-center rounded-[9px] ${done ? "bg-flame text-white" : "bg-sunken text-ink-muted"}`}><SlotIcon size={15} /></span>
              <span className="font-mono">{name}</span>
            </span>
            <span className={done ? "text-success" : "text-muted"}>{done ? <CheckIcon size={14} /> : <PlusIcon size={14} />}</span>
          </li>
        ))}
      </ul>
      <ButtonLink href="/builder" variant="accent" icon={ArrowEndIcon} className="mt-auto h-12 self-start px-6 text-[15px] max-sm:w-full">{t("start")}</ButtonLink>
    </section>
  );
}
