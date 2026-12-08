import type { Piece, Shape, SlotDrawing } from "./blueprint-geometry.ts";

/**
 * Where things happen on the case drawing, and how a part moves in: the anchor of a slot (its "+" marker and its callout), the anchor of one
 * piece (where its spark bursts), the way each kind of part travels into its place, and which piece was just installed.
 */

export interface Point {
  x: number;
  y: number;
}

/** The middle of a mark: a rectangle's or a circle's centre; a path has none. */
export function shapeCenter(shape: Shape): Point | null {
  if (shape.kind === "rect") return { x: shape.x + shape.width / 2, y: shape.y + shape.height / 2 };
  if (shape.kind === "circle") return { x: shape.cx, y: shape.cy };
  return null;
}

/** Where a piece sits: the middle of its first outline, else its label. */
export function pieceAnchor(piece: Piece): Point | null {
  for (const shape of piece.parts) {
    const center = shapeCenter(shape);
    if (center) return center;
  }
  return piece.label ?? null;
}

/** Where a slot's marker and callout go: the slot's label (placed so no two slots share it), else its first piece's anchor; null without pieces. */
export function slotAnchor(drawing: SlotDrawing | undefined): Point | null {
  const first = drawing?.pieces[0];
  if (!first) return null;
  return drawing.label ?? pieceAnchor(first);
}

/** The middle of a mark's top edge: a rectangle's or a circle's; a path has none. */
export function shapeTop(shape: Shape): Point | null {
  if (shape.kind === "rect") return { x: shape.x + shape.width / 2, y: shape.y };
  if (shape.kind === "circle") return { x: shape.cx, y: shape.cy - shape.r };
  return null;
}

/** Where a slot's callout stands: on the top edge of its first outline, so it never covers the part it names; else on the slot's anchor. */
export function calloutAnchor(drawing: SlotDrawing | undefined): Point | null {
  for (const shape of drawing?.pieces[0]?.parts ?? []) {
    const top = shapeTop(shape);
    if (top) return top;
  }
  return slotAnchor(drawing);
}

/** How a part enters: the offset it starts from (drawing units), its starting scale and turn. */
export interface Entry {
  x: number;
  y: number;
  scale: number;
  turn: number;
}

const STILL: Entry = { x: 0, y: 0, scale: 1, turn: 0 };

/**
 * Each part travels the way it goes into a real case: the board slides onto its standoffs from the rear, memory and the cooler drop from
 * above, the processor lowers into its socket, the card comes in towards the glass, the power supply slides in from the back, drives from the
 * front, and a fan pops in spinning. The case itself is always there and only lights up.
 */
const ENTRIES: Readonly<Record<string, Entry>> = {
  BOARD: { x: 34, y: -26, scale: 0.96, turn: 0 },
  PSU: { x: 64, y: 0, scale: 1, turn: 0 },
  SSD: { x: -46, y: 0, scale: 1, turn: 0 },
  RAM: { x: 0, y: -58, scale: 1, turn: 0 },
  GPU: { x: 0, y: -16, scale: 1.18, turn: 0 },
  CPU: { x: 0, y: -32, scale: 1.3, turn: 0 },
  COOL: { x: 0, y: -48, scale: 1, turn: 0 },
  FAN: { x: 0, y: 0, scale: 0.35, turn: -120 }
};

export const entryOf = (slot: string): Entry => ENTRIES[slot] ?? STILL;

/** What the drawing shows of a slot: how many of its pieces are lit, and which models fill it. */
export interface SlotSnapshot {
  lit: number;
  models: string;
}

/**
 * The piece that was just installed, comparing the drawing before and after a change: a slot that gained a lit piece (its newest one), or
 * one whose model was swapped (its first piece). Null when nothing was added (a part removed, or the first picture).
 */
export function installedPiece(
  before: ReadonlyMap<string, SlotSnapshot>,
  now: ReadonlyMap<string, SlotSnapshot>
): { slot: string; piece: number } | null {
  let found: { slot: string; piece: number } | null = null;
  for (const [slot, current] of now) {
    const previous = before.get(slot);
    if (!previous || current.lit === 0) continue;
    if (current.lit > previous.lit) found = { slot, piece: current.lit - 1 };
    else if (current.models !== previous.models) found = { slot, piece: 0 };
  }
  return found;
}

/** The sparks of an installed part: `count` short trails around a circle, every other one a little longer. */
export function sparkVectors(count = 8, reach = 20): Point[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (2 * Math.PI * index) / count + Math.PI / count;
    const distance = index % 2 === 0 ? reach : reach * 0.7;
    return { x: Math.round(Math.cos(angle) * distance * 10) / 10, y: Math.round(Math.sin(angle) * distance * 10) / 10 };
  });
}

/**
 * The air the fans move, drawn as three streams from the front intakes across the board to the rear and top exhausts (the drawing's front
 * is on the left).
 */
export const AIRFLOW: readonly string[] = [
  "M66 114C124 112 196 94 262 78",
  "M66 64C122 58 196 56 262 70",
  "M66 166C136 172 206 128 262 86"
];
