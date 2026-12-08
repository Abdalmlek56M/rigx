"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CategoryIcon } from "@/components/ui/category-icon";
import { EmptyState } from "@/components/ui/EmptyState";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { CheckIcon, CpuIcon } from "@/components/ui/icons";
import { fillTemplate, siteUrl, whatsAppUrl } from "@/lib/contact";
import { CaseBlueprint } from "./CaseBlueprint";
import { OptionPanel } from "./OptionPanel";
import { SlotList, type SlotInfo } from "./SlotList";
import { SummaryPanel } from "./SummaryPanel";
import { partsParam, type BuilderParams } from "./builder-state";
import { powerAdvice } from "./builder-summary";
import { slotIsFull, takesSeveralParts } from "./slot-limits";
import { useBuilder } from "./use-builder";

interface BuilderAppProps {
  start: BuilderParams;
  slots: SlotInfo[];
  specNames: Record<string, string>;
  whatsApp: { number: string | null; template: string };
  /** The store's domain, for the public link in the WhatsApp message. */
  domain: string | null;
}

const MOBILE_QUERY = "(max-width: 1023px)";
const ADVANCE_DELAY_MS = 480;

/**
 * RIGX Builder's workbench. Wide screens (xl) have three columns: the live stage with the slot list, the active slot's options, and the
 * build summary (the one place that shows progress, compatibility, power and the total). Small laptops and tablets in landscape (lg) keep
 * the stage beside the options and turn the summary into a bottom bar, so the options never get squeezed. Phones stack the stage, the
 * options (with a slot ribbon above them) and then the slot list, under the same bottom bar.
 */
export function BuilderApp({ start, slots, specNames, whatsApp, domain }: BuilderAppProps) {
  const t = useTranslations("builder");
  const b = useBuilder(start);
  const [chosenSlot, setChosenSlot] = useState<string | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [pickedNotice, setPickedNotice] = useState<{ slot: string; next: string | null } | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const slotNames = Object.fromEntries(slots.map((entry) => [entry.slot, entry.name]));
  const filled = b.evaluation.parts.map((part) => part.slot);
  const filledSet = new Set(filled);
  const nextEmpty = (taken: readonly string[]) => slots.find((entry) => !taken.includes(entry.slot))?.slot ?? null;
  const active = chosenSlot ?? nextEmpty(filled) ?? slots[0]?.slot ?? null;

  function clearTimers() {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }

  function selectSlot(slot: string) {
    clearTimers();
    setPickedNotice(null);
    setChosenSlot(slot);
    if (window.matchMedia(MOBILE_QUERY).matches) panel.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (!b.ready) return <p role="status" className="shell py-16 text-center text-ink-muted">{t("opening")}</p>;
  if (active === null) {
    return (
      <div className="shell py-16">
        <EmptyState
          icon={CpuIcon}
          title={t("noSlots")}
          help={t("noSlotsBody")}
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              {whatsApp.number ? (
                <WhatsAppButton href={whatsAppUrl(whatsApp.number, fillTemplate(whatsApp.template, {}))}>{t("noSlotsWhatsApp")}</WhatsAppButton>
              ) : null}
              <ButtonLink href="/builds" variant="secondary">{t("noSlotsBuilds")}</ButtonLink>
            </div>
          }
        />
      </div>
    );
  }

  function handlePick(code: string) {
    if (active === null) return;
    clearTimers();
    const wasSelected = b.parts.some((part) => part.code === code);
    b.pick(active, code);

    // Pin the current slot immediately so `active` doesn't yank the user instantaneously on render!
    setChosenSlot(active);

    if (wasSelected) {
      setPickedNotice(null);
      return;
    }

    const currentName = slotNames[active] ?? active;
    const candidateNext = !autoAdvance || takesSeveralParts(active) ? null : nextEmpty([...filled, active]);
    const nextSlot = candidateNext && candidateNext !== active ? candidateNext : null;

    setPickedNotice({ slot: currentName, next: nextSlot ? (slotNames[nextSlot] ?? nextSlot) : null });
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setPickedNotice(null), 1650);

    if (nextSlot) {
      advanceTimerRef.current = window.setTimeout(() => {
        setChosenSlot(nextSlot);
        advanceTimerRef.current = null;
      }, ADVANCE_DELAY_MS);
    }
  }

  return (
    <div className="flex shell flex-col gap-4 pb-32 xl:pb-16">
      {b.openFailed ? <Card padding="sm"><p className="m-0 text-sm">{t("openFailed")}</p></Card> : null}
      {b.unmatched.length > 0 ? (
        <Card padding="sm" className="gap-2">
          <b className="text-sm">{t("unmatched")}</b>
          <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm text-ink-muted">
            {b.unmatched.map((part) => (
              <li key={`${part.modelName}-${part.condition}`} dir="auto" className="[unicode-bidi:isolate]">{part.modelName}</li>
            ))}
          </ul>
        </Card>
      ) : null}
      {b.evaluation.missingCodes.length > 0 ? (
        <Card padding="sm" className="gap-3">
          <span className="text-sm">{t("missing")}</span>
          <div className="flex flex-wrap gap-2">
            {b.evaluation.missingCodes.map((code) => (
              <Button key={code} type="button" variant="secondary" size="sm" onClick={() => b.remove(code)}>
                <span dir="ltr" className="font-mono">{code}</span> — {t("removeMissing")}
              </Button>
            ))}
          </div>
        </Card>
      ) : null}

      <div className="grid items-start gap-5 lg:grid-cols-[330px_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)_340px] 2xl:grid-cols-[380px_minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-4 max-lg:contents">
          <CaseBlueprint
            slots={slots} parts={b.evaluation.parts} issues={b.evaluation.issues} active={active} onSelect={selectSlot}
            power={powerAdvice(b.evaluation)}
          />
          <div className="max-lg:order-2">
            <SlotList slots={slots} parts={b.evaluation.parts} active={active} onSelect={selectSlot} onClear={b.clear} onRemove={b.remove} onQuantity={b.changeQuantity} />
          </div>
        </div>

        <div ref={panel} className="flex min-w-0 scroll-mt-24 flex-col gap-3 max-lg:order-1">
          <nav aria-label={t("slotsLabel")} className="flex gap-1.5 overflow-x-auto rounded-full border border-line bg-surface p-1.5 shadow-soft [scrollbar-width:none] lg:hidden">
            {slots.map((entry, index) => {
              const isCurrent = entry.slot === active;
              const isDone = filledSet.has(entry.slot);
              return (
                <button
                  key={entry.slot}
                  type="button"
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => selectSlot(entry.slot)}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                    isCurrent ? "bg-flame text-white" : isDone ? "bg-sunken text-ink" : "text-ink-muted hover:bg-sunken hover:text-ink"
                  }`}
                >
                  {isDone && !isCurrent ? (
                    <span aria-hidden="true" className="flex size-4 items-center justify-center rounded-full bg-success text-white"><CheckIcon size={10} /></span>
                  ) : (
                    <CategoryIcon slug={entry.slot.toLowerCase()} size={14} />
                  )}
                  <span className="tabular-nums">{index + 1}. {entry.name}</span>
                </button>
              );
            })}
          </nav>

          {pickedNotice ? (
            <div role="status" className="pop-down flex items-center gap-2.5 rounded-[14px] bg-success-soft px-3.5 py-2.5 text-[13px] font-semibold text-ink ring-1 ring-success/30">
              <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success text-white"><CheckIcon size={13} /></span>
              {pickedNotice.next
                ? t("options.justPicked", { slot: pickedNotice.slot, next: pickedNotice.next })
                : t("options.justPickedStay", { slot: pickedNotice.slot })}
            </div>
          ) : null}

          <OptionPanel
            key={active}
            slot={active}
            slotName={slotNames[active] ?? active}
            partsKey={partsParam(b.parts)}
            selectedCodes={new Set(b.parts.map((part) => part.code))}
            filledSlots={filled}
            slotFull={slotIsFull(active, b.evaluation.parts.filter((part) => part.slot === active))}
            slotNames={slotNames}
            specNames={specNames}
            onPick={handlePick}
            toolbar={
              <button
                type="button"
                aria-pressed={autoAdvance}
                onClick={() => setAutoAdvance((value) => !value)}
                className="inline-flex h-8 shrink-0 items-center gap-2 rounded-full bg-sunken px-3 text-xs font-semibold text-ink-muted ring-1 ring-line transition-colors hover:text-ink aria-pressed:text-ink"
              >
                <span aria-hidden="true" className={`relative h-4 w-7 rounded-full transition-colors ${autoAdvance ? "bg-orange" : "bg-line"}`}>
                  <span className={`absolute top-0.5 size-3 rounded-full bg-white shadow-sm transition-[inset-inline-start] ${autoAdvance ? "start-3.5" : "start-0.5"}`} />
                </span>
                {t("options.autoAdvance")}
              </button>
            }
          />
        </div>

        <SummaryPanel
          evaluation={b.evaluation}
          parts={b.parts}
          checking={b.checking}
          checkFailed={b.checkFailed}
          slotCount={slots.length}
          slotNames={slotNames}
          specNames={specNames}
          whatsApp={whatsApp}
          shared={b.share}
          fallbackLink={siteUrl(domain, b.path)}
          builderPath={b.path}
          onCopyLink={b.copyLink}
          name={b.name}
          onNameChange={b.setName}
          visibility={b.visibility}
          onVisibilityChange={b.setVisibility}
          shareFailed={b.shareFailed}
          onReset={() => { clearTimers(); setPickedNotice(null); b.resetAll(); }}
        />
      </div>
    </div>
  );
}
