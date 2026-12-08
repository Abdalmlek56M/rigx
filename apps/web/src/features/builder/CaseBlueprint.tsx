"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CaseIcon, CheckIcon, WifiIcon } from "@/components/ui/icons";
import { joinValues } from "@/lib/format";
import { BLUEPRINT_HEIGHT, BLUEPRINT_WIDTH, type Shape } from "./blueprint-geometry";
import { GLASS, slotDrawings } from "./blueprint-shapes";
import { blueprintSlots, litPieces, type BlueprintSlot } from "./blueprint-state";
import { pcLayout, type PcLayout } from "./pc-layout";
import { takesQuantity } from "./slot-limits";
import { useTilt } from "./use-tilt";

interface CaseBlueprintProps {
  /** The slots the store has, with their display names. */
  slots: readonly { slot: string; name: string }[];
  parts: readonly Schemas["BuilderPartView"][];
  issues: readonly Schemas["BuilderIssue"][];
  active: string | null;
  onSelect: (slot: string) => void;
}

function draw(shape: Shape, key: string, props: Record<string, string | undefined>): ReactNode {
  const common = { "data-role": shape.role, ...props };
  if (shape.kind === "rect") return <rect key={key} {...common} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={shape.radius} />;
  if (shape.kind === "circle") return <circle key={key} {...common} cx={shape.cx} cy={shape.cy} r={shape.r} />;
  return <path key={key} {...common} d={shape.d} />;
}

const BOARD_NAMES = { atx: "ATX", matx: "Micro-ATX", itx: "Mini-ITX" } as const;

/** How many pieces of a slot are in the build: memory counts sticks (a kit of two is two), every other slot its quantity. */
const piecesOf = (entry: BlueprintSlot, layout: PcLayout) => (entry.slot === "RAM" ? layout.sticks : entry.count);

/** The name of a slot on the drawing: "رامات ×2" when several pieces of a quantity slot are chosen. */
function slotLabel(name: string, entry: BlueprintSlot, layout: PcLayout): string {
  const pieces = piecesOf(entry, layout);
  return pieces > 1 && takesQuantity(entry.slot) ? `${name} ×${pieces}` : name;
}

/**
 * The PC seen through its tempered-glass side panel: a dark steel case with its back wall, cable grommets and fan frames; the board and every
 * part in its real place; the glass on a layer of its own over them. A part that is not chosen is a faint outline on the back wall; a chosen
 * one is drawn in its real colours with an orange light (fan rings, memory and card strips) and flares once as it is added. Fans, drives and
 * sticks of memory appear one by one as many as are chosen, and the board, the card's fans, the cooler and the antennas follow the parts'
 * specs (`pcLayout`). The slot being chosen glows; a part that clashes with another is tinted. The picture turns a little with the mouse or
 * a sideways drag (`useTilt`), the glass moving a touch more than the parts. A click on a part chooses its slot (the slot list stays the
 * keyboard way, so the drawing is not focusable).
 * It sits on a dark forge panel in both themes: a power rail with one segment per slot, a HUD stage (grid, corner marks, a slow scan line,
 * an orange glow that grows with the build) and the slot being chosen under it with a pulsing beacon.
 */
export function CaseBlueprint({ slots, parts, issues, active, onSelect }: CaseBlueprintProps) {
  const t = useTranslations("builder.blueprint");
  const locale = useLocale();
  const id = useId();
  const names = Object.fromEntries(slots.map((entry) => [entry.slot, entry.name]));
  const layout = pcLayout(parts);
  const drawings = slotDrawings(layout);
  const drawn = blueprintSlots(slots.map((entry) => entry.slot), parts, issues, active);
  const filled = drawn.filter((entry) => entry.filled).length;
  const tiltHandlers = useTilt<HTMLDivElement>();
  const style = {
    "--bp-metal": `url(#${id}-metal)`,
    "--bp-part-fill": `url(#${id}-part)`,
    "--bp-pcb": `url(#${id}-pcb)`,
    "--bp-pane": `url(#${id}-pane)`
  } as CSSProperties;
  const viewBox = `0 0 ${BLUEPRINT_WIDTH} ${BLUEPRINT_HEIGHT}`;

  const activeEntry = drawn.find((entry) => entry.slot === active) ?? null;
  const activeName = active ? (names[active] ?? active) : null;
  const progress = drawn.length > 0 ? filled / drawn.length : 0;
  const complete = drawn.length > 0 && filled === drawn.length;

  return (
    <section
      data-theme="dark" aria-labelledby={`${id}-title`} data-complete={complete ? "true" : undefined}
      className="bp-panel bg-forge relative isolate flex flex-col overflow-hidden rounded-panel shadow-lift"
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-4">
        <h2 id={`${id}-title`} className="m-0 flex min-w-0 items-center gap-2.5 type-section-title text-white">
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]">
            <CaseIcon size={18} />
          </span>
          {t("title")}
        </h2>
        {complete ? (
          <StatusBadge tone="success" icon={CheckIcon}>{t("complete")}</StatusBadge>
        ) : (
          <span dir="ltr" aria-label={t("label", { count: filled, total: drawn.length })} className="type-figure text-[22px] leading-none text-white">
            {filled}<span className="text-white/45">/{drawn.length}</span>
          </span>
        )}
      </div>

      <ol aria-hidden="true" className="m-0 flex list-none gap-1 px-4 pt-3">
        {drawn.map((entry) => (
          <li key={entry.slot} className="bp-seg h-1.5 flex-1 rounded-full" data-state={entry.filled ? "on" : "off"} data-active={entry.active ? "true" : undefined} />
        ))}
      </ol>

      <div className="flex flex-col items-center gap-3 p-3">
        <div className="bp-hud relative flex w-full flex-col items-center overflow-hidden rounded-[20px] px-2 py-4" style={{ "--bp-progress": progress } as CSSProperties}>
          <span aria-hidden="true" className="bp-scan" />
          <div
            className="bp-stage relative w-full max-w-[320px]"
            style={style}
            {...tiltHandlers}
          >
          <div className="bp-rig">
          <svg aria-hidden="true" viewBox={viewBox} className="bp-svg bp-layer bp-layer-back">
            <defs>
              <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#464d59" />
                <stop offset="0.45" stopColor="#252931" />
                <stop offset="1" stopColor="#121418" />
              </linearGradient>
              <linearGradient id={`${id}-part`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#59616e" />
                <stop offset="0.5" stopColor="#353b45" />
                <stop offset="1" stopColor="#21252c" />
              </linearGradient>
              <linearGradient id={`${id}-pcb`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#252a33" />
                <stop offset="0.6" stopColor="#181c23" />
                <stop offset="1" stopColor="#101318" />
              </linearGradient>
              <linearGradient id={`${id}-pane`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e8f1fb" stopOpacity="0.2" />
                <stop offset="0.48" stopColor="#dfe9f3" stopOpacity="0.03" />
                <stop offset="1" stopColor="#e8f1fb" stopOpacity="0.12" />
              </linearGradient>
              <radialGradient id={`${id}-chamber`} cx="0.52" cy="0.48" r="0.5">
                <stop offset="0" stopColor="#ff6b2c" stopOpacity={String(0.06 + progress * 0.22)} />
                <stop offset="1" stopColor="#ff6b2c" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx={160} cy={180} rx={118} ry={136} fill={`url(#${id}-chamber)`} />
            <rect x={36} y={360} width={248} height={9} rx={4.5} className="bp-floor" />
          </svg>
          <svg
            role="img"
            aria-label={t("label", { count: filled, total: drawn.length })}
            viewBox={viewBox}
            className="bp-svg bp-layer bp-layer-parts"
          >
            {drawn.map((entry) => {
              const drawing = drawings[entry.slot];
              if (!drawing) return null;
              const name = names[entry.slot] ?? entry.slot;
              const lit = litPieces(drawing, piecesOf(entry, layout));
              return (
                <g key={entry.slot} onClick={() => onSelect(entry.slot)}>
                  <title>{entry.filled ? t("partFilled", { slot: name, model: joinValues(entry.models, locale) }) : t("partEmpty", { slot: name })}</title>
                  {drawing.pieces.map((piece, index) => {
                    const state = index < lit ? "filled" : "empty";
                    const key = `${entry.slot}-${index}`;
                    return (
                      <g key={key}>
                        {piece.parts.map((shape, at) =>
                          draw(shape, `${key}-p${at}`, {
                            className: "bp-part",
                            "data-slot": entry.slot,
                            "data-state": state,
                            "data-active": entry.active ? "true" : undefined,
                            "data-issue": entry.issue === "none" ? undefined : entry.issue
                          })
                        )}
                        {piece.details.map((shape, at) => draw(shape, `${key}-d${at}`, { className: "bp-detail", "data-slot": entry.slot, "data-state": state }))}
                        {state === "filled" && piece.label ? <text x={piece.label.x} y={piece.label.y} textAnchor="middle" className="bp-label">{name}</text> : null}
                      </g>
                    );
                  })}
                  {entry.filled && drawing.label ? (
                    <text x={drawing.label.x} y={drawing.label.y} textAnchor="middle" className="bp-label">{slotLabel(name, entry, layout)}</text>
                  ) : null}
                </g>
              );
            })}
          </svg>
          <svg aria-hidden="true" viewBox={viewBox} className="bp-svg bp-layer bp-layer-glass">
            {GLASS.map((shape, at) => draw(shape, `glass-${at}`, { className: "bp-glass" }))}
          </svg>
          </div>
          </div>
        </div>

        {activeEntry && activeName ? (
          <div className="flex w-full items-center gap-2.5 rounded-[14px] bg-white/[0.06] px-3 py-2 text-xs ring-1 ring-white/10">
            <span aria-hidden="true" className="bp-beacon" />
            <span className="shrink-0 font-bold text-white">{activeName}</span>
            <span dir={activeEntry.filled ? "ltr" : undefined} className="min-w-0 flex-1 truncate text-end font-semibold text-white/65 [unicode-bidi:isolate]">
              {activeEntry.filled ? joinValues(activeEntry.models, locale) : t("legendOff")}
            </span>
          </div>
        ) : null}

        {parts.some((part) => part.slot === "BOARD") ? (
          <ul aria-label={t("boardFacts")} className="m-0 flex list-none flex-wrap items-center justify-center gap-1.5 p-0 text-xs font-semibold text-white/85">
            <li dir="ltr" className="rounded-full bg-white/[0.06] px-2.5 py-1 ring-1 ring-white/10">{BOARD_NAMES[layout.board]}</li>
            <li className="rounded-full bg-white/[0.06] px-2.5 py-1 ring-1 ring-white/10">{t("ramSlots", { used: layout.sticks, total: layout.ramSlots })}</li>
            {layout.wifi ? (
              <li className="inline-flex items-center gap-1 rounded-full bg-orange/15 px-2.5 py-1 text-orange-text ring-1 ring-orange/30">
                <span aria-hidden="true" className="flex"><WifiIcon size={13} /></span>
                {t("wifi")}
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>

      <ul className="m-0 flex list-none items-center justify-center gap-5 border-t border-white/10 px-4 py-2.5 text-xs font-medium text-white/65">
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="bp-key" data-state="filled" />{t("legendOn")}</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="bp-key" data-state="empty" />{t("legendOff")}</li>
      </ul>
    </section>
  );
}
