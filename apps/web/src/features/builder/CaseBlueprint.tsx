"use client";

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AlertIcon, BoltIcon, CaseIcon, CheckIcon, WifiIcon } from "@/components/ui/icons";
import { joinValues } from "@/lib/format";
import { BLUEPRINT_HEIGHT, BLUEPRINT_WIDTH, type Shape } from "./blueprint-geometry";
import { AIRFLOW, calloutAnchor, entryOf, installedPiece, pieceAnchor, slotAnchor, sparkVectors, type Point, type SlotSnapshot } from "./blueprint-motion";
import { GLASS, slotDrawings } from "./blueprint-shapes";
import { blueprintSlots, litPieces, type BlueprintSlot } from "./blueprint-state";
import { powerFillPercent, type PowerAdvice } from "./builder-summary";
import { pcLayout, type PcLayout } from "./pc-layout";
import { takesQuantity } from "./slot-limits";
import { useCountUp } from "./use-count-up";
import { useTilt } from "./use-tilt";

interface CaseBlueprintProps {
  /** The slots the store has, with their display names. */
  slots: readonly { slot: string; name: string }[];
  parts: readonly Schemas["BuilderPartView"][];
  issues: readonly Schemas["BuilderIssue"][];
  active: string | null;
  onSelect: (slot: string) => void;
  /** The build's power reading (estimate against the supply), shown live on the stage. */
  power: PowerAdvice;
}

function draw(shape: Shape, key: string, props: Record<string, string | undefined>): ReactNode {
  const common = { "data-role": shape.role, ...props };
  if (shape.kind === "rect") return <rect key={key} {...common} x={shape.x} y={shape.y} width={shape.width} height={shape.height} rx={shape.radius} />;
  if (shape.kind === "circle") return <circle key={key} {...common} cx={shape.cx} cy={shape.cy} r={shape.r} />;
  return <path key={key} {...common} d={shape.d} />;
}

const BOARD_NAMES = { atx: "ATX", matx: "Micro-ATX", itx: "Mini-ITX" } as const;

/** How long a build that opens already filled keeps assembling itself part after part. */
const INTRO_MS = 2000;
const SPARKS = sparkVectors();

const TONE_TEXT = { ok: "text-success", warn: "text-warning", bad: "text-error-text", idle: "text-white/80" } as const;
type Tone = keyof typeof TONE_TEXT;

const POWER_TONE: Readonly<Record<PowerAdvice["state"], Tone>> = { ok: "ok", near: "warn", over: "bad", noSupply: "idle", unknown: "idle" };

/** How many pieces of a slot are in the build: memory counts sticks (a kit of two is two), every other slot its quantity. */
const piecesOf = (entry: BlueprintSlot, layout: PcLayout) => (entry.slot === "RAM" ? layout.sticks : entry.count);

/** The name of a slot on the drawing: "رامات ×2" when several pieces of a quantity slot are chosen. */
function slotLabel(name: string, entry: BlueprintSlot, layout: PcLayout): string {
  const pieces = piecesOf(entry, layout);
  return pieces > 1 && takesQuantity(entry.slot) ? `${name} ×${pieces}` : name;
}

/** Where a point of the drawing lands on the stage, in percent of its box; a callout keeps clear of the stage's sides. */
const placeAt = (point: Point): CSSProperties => ({
  left: `clamp(88px, ${(point.x / BLUEPRINT_WIDTH) * 100}%, calc(100% - 88px))`,
  top: `max(44px, ${(point.y / BLUEPRINT_HEIGHT) * 100}%)`
});

/**
 * RIGX Builder's live stage: the PC seen through its tempered-glass side panel, a dark steel case with every part in its real place and the
 * glass on a layer of its own over them. A part not chosen yet is a faint outline with a "+" marker on it (the slot being chosen pulses and its
 * outline marches); a click on a part chooses its slot. A chosen part travels into its place the way it goes into a real case (`entryOf`)
 * and snaps with a burst of sparks; swapping a model installs the new one. Under a mouse, the part pointed at is singled out (the rest dims)
 * with a callout of its name and model. Fans, drives and sticks of memory appear one by one as many as are chosen, and the board, the
 * card's fans, the cooler and the antennas follow the parts' specs (`pcLayout`); once there are case fans, air streams through the case.
 * The stage reads the build live (power drawn against the supply, compatibility), and a complete build powers on: the lights run in a
 * wave, the fans spin up, the air runs strong and the rail turns green. A build that opens already filled assembles itself part by part. The
 * picture turns a little with the mouse or a sideways drag (`useTilt`). All motion is off under reduced motion; the slot list stays the
 * keyboard way, so the drawing is not focusable.
 */
export function CaseBlueprint({ slots, parts, issues, active, onSelect, power }: CaseBlueprintProps) {
  const t = useTranslations("builder.blueprint");
  const locale = useLocale();
  const id = useId();
  const names = Object.fromEntries(slots.map((entry) => [entry.slot, entry.name]));
  const layout = pcLayout(parts);
  const drawings = slotDrawings(layout);
  const drawn = blueprintSlots(slots.map((entry) => entry.slot), parts, issues, active);
  const filled = drawn.filter((entry) => entry.filled).length;
  const tiltHandlers = useTilt<HTMLDivElement>();
  const watts = useCountUp(power.estimate ?? 0);

  const lit = drawn.map((entry) => litPieces(drawings[entry.slot], piecesOf(entry, layout)));
  const now = new Map<string, SlotSnapshot>(drawn.map((entry, index) => [entry.slot, { lit: lit[index]!, models: entry.models.join("|") }]));
  const signature = [...now].map(([slot, snap]) => `${slot}:${snap.lit}:${snap.models}`).join(";");

  // The piece just installed bursts with sparks: compared with the last picture while rendering, so the burst starts with the part's move.
  const [seen, setSeen] = useState({ signature, snapshot: now });
  const [burst, setBurst] = useState<{ id: number; at: Point } | null>(null);
  if (seen.signature !== signature) {
    const found = installedPiece(seen.snapshot, now);
    const piece = found ? drawings[found.slot]?.pieces[found.piece] : undefined;
    const point = piece ? pieceAnchor(piece) : null;
    setSeen({ signature, snapshot: now });
    if (point) setBurst({ id: (burst?.id ?? 0) + 1, at: point });
  }

  const [intro, setIntro] = useState(() => parts.length > 0);
  useEffect(() => {
    if (!intro) return;
    const timer = window.setTimeout(() => setIntro(false), INTRO_MS);
    return () => window.clearTimeout(timer);
  }, [intro]);

  const [hovered, setHovered] = useState<string | null>(null);
  const hoveredEntry = drawn.find((entry) => entry.slot === hovered) ?? null;
  const hoveredAnchor = hoveredEntry ? calloutAnchor(drawings[hoveredEntry.slot]) : null;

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
  const fans = layout.caseFans + (lit[drawn.findIndex((entry) => entry.slot === "FAN")] ?? 0);

  const worst = drawn.some((entry) => entry.issue === "conflict") ? "conflict" : drawn.some((entry) => entry.issue === "warning") ? "warning" : "none";
  const compat: { tone: Tone; text: string } =
    parts.length === 0
      ? { tone: "idle", text: t("hudIdle") }
      : worst === "conflict"
        ? { tone: "bad", text: t("hudConflict") }
        : worst === "warning"
          ? { tone: "warn", text: t("hudWarning") }
          : { tone: "ok", text: t("hudOk") };
  const powerTone = POWER_TONE[power.state];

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
        <div className="bp-hud relative flex w-full flex-col items-center overflow-hidden rounded-[20px] px-2 pb-4 pt-2.5" style={{ "--bp-progress": progress } as CSSProperties}>
          <span aria-hidden="true" className="bp-scan" />

          <div aria-hidden="true" className="relative z-10 flex w-full items-center justify-between gap-2">
            <span dir="ltr" className={`bp-chip ${TONE_TEXT[powerTone]}`}>
              <BoltIcon size={12} />
              <span className="font-mono tabular-nums">
                {watts}W{power.capacity !== null ? <span className="text-white/45"> / {power.capacity}W</span> : null}
              </span>
              {power.share !== null ? (
                <span className="bp-meter"><span style={{ width: `${powerFillPercent(power)}%` }} /></span>
              ) : null}
            </span>
            <span className={`bp-chip ${TONE_TEXT[compat.tone]}`}>
              {compat.tone === "bad" || compat.tone === "warn" ? <AlertIcon size={12} /> : <span className="bp-dot" />}
              {compat.text}
            </span>
          </div>

          <div className="bp-stage relative mt-1 w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[340px]" style={style} {...tiltHandlers}>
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
                data-inspect={hovered && hovered !== "CASE" ? "true" : undefined}
              >
                {drawn.map((entry, order) => {
                  const drawing = drawings[entry.slot];
                  if (!drawing) return null;
                  const name = names[entry.slot] ?? entry.slot;
                  const pieces = lit[order]!;
                  const anchor = slotAnchor(drawing);
                  const move = entryOf(entry.slot);
                  return (
                    <g
                      key={entry.slot}
                      className="bp-slot"
                      data-slot={entry.slot}
                      data-hovered={hovered === entry.slot ? "true" : undefined}
                      style={{ "--bp-order": order } as CSSProperties}
                      onClick={() => onSelect(entry.slot)}
                      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(entry.slot)}
                      onPointerLeave={() => setHovered((current) => (current === entry.slot ? null : current))}
                    >
                      <title>{entry.filled ? t("partFilled", { slot: name, model: joinValues(entry.models, locale) }) : t("partEmpty", { slot: name })}</title>
                      {drawing.pieces.map((piece, index) => {
                        const state = index < pieces ? "filled" : "empty";
                        // The model is in the key so a swapped part is installed anew.
                        const key = `${entry.slot}-${index}-${state === "filled" ? entry.models.join("|") : ""}`;
                        const delay = (intro ? order * 140 : 0) + index * 80;
                        const pieceStyle = {
                          "--bp-fx": `${move.x}px`,
                          "--bp-fy": `${move.y}px`,
                          "--bp-fs": move.scale,
                          "--bp-fr": `${move.turn}deg`,
                          "--bp-delay": `${delay}ms`
                        } as CSSProperties;
                        return (
                          <g key={key} className="bp-piece" data-slot={entry.slot} data-state={state} style={pieceStyle}>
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
                      {!entry.filled && anchor ? (
                        <g className="bp-hot" data-active={entry.active ? "true" : undefined} transform={`translate(${anchor.x} ${anchor.y})`}>
                          <circle r={7.5} className="bp-hot-ring" />
                          <circle r={7.5} className="bp-hot-dot" />
                          <path d="M-3.2 0H3.2M0 -3.2V3.2" className="bp-hot-plus" />
                        </g>
                      ) : null}
                    </g>
                  );
                })}

                {fans > 0 || complete ? (
                  <g className="bp-air" data-strong={complete ? "true" : undefined}>
                    {AIRFLOW.map((d, index) => <path key={d} d={d} style={{ "--bp-air-delay": `${index * -0.7}s` } as CSSProperties} />)}
                  </g>
                ) : null}

                {burst ? (
                  <g key={burst.id} className="bp-burst" transform={`translate(${burst.at.x} ${burst.at.y})`}>
                    <circle r={9} className="bp-burst-ring" />
                    {SPARKS.map((spark, index) => (
                      <circle key={index} r={1.7} className="bp-spark" style={{ "--sx": `${spark.x}px`, "--sy": `${spark.y}px` } as CSSProperties} />
                    ))}
                  </g>
                ) : null}
              </svg>

              <svg aria-hidden="true" viewBox={viewBox} className="bp-svg bp-layer bp-layer-glass">
                {GLASS.map((shape, index) => draw(shape, `glass-${index}`, { className: "bp-glass" }))}
              </svg>
            </div>

            {hoveredEntry && hoveredAnchor ? (
              <div aria-hidden="true" className="bp-callout" style={placeAt(hoveredAnchor)}>
                <b className="text-[12px] text-white">{names[hoveredEntry.slot] ?? hoveredEntry.slot}</b>
                <span dir={hoveredEntry.filled ? "ltr" : undefined} className="max-w-[210px] truncate text-[11px] font-semibold text-white/70 [unicode-bidi:isolate]">
                  {hoveredEntry.filled ? joinValues(hoveredEntry.models, locale) : t("tapToPick")}
                </span>
              </div>
            ) : null}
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

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-white/10 px-4 py-2.5 text-xs font-medium text-white/65">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="bp-hint-plus" />
          {complete ? t("hintComplete") : t("hint")}
        </span>
        <ul className="m-0 flex list-none items-center gap-4 p-0">
          <li className="flex items-center gap-1.5"><span aria-hidden="true" className="bp-key" data-state="filled" />{t("legendOn")}</li>
          <li className="flex items-center gap-1.5"><span aria-hidden="true" className="bp-key" data-state="empty" />{t("legendOff")}</li>
        </ul>
      </div>
    </section>
  );
}
