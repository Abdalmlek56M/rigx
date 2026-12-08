import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BLUEPRINT_HEIGHT, BLUEPRINT_WIDTH, circle, path, rect } from "./blueprint-geometry.ts";
import { calloutAnchor, installedPiece, pieceAnchor, shapeCenter, shapeTop, slotAnchor, sparkVectors, type SlotSnapshot } from "./blueprint-motion.ts";
import { BLUEPRINT_ORDER, slotDrawings } from "./blueprint-shapes.ts";
import { DEFAULT_LAYOUT } from "./pc-layout.ts";

const snapshot = (entries: Record<string, [number, string]>) =>
  new Map<string, SlotSnapshot>(Object.entries(entries).map(([slot, [lit, models]]) => [slot, { lit, models }]));

describe("anchors", () => {
  it("finds the middle of rectangles and circles, and none for a path", () => {
    assert.deepEqual(shapeCenter(rect(10, 20, 30, 40)), { x: 25, y: 40 });
    assert.deepEqual(shapeCenter(circle(5, 6, 3)), { x: 5, y: 6 });
    assert.equal(shapeCenter(path("M0 0H4")), null);
  });

  it("anchors a piece on its first measurable outline, then on its label", () => {
    assert.deepEqual(pieceAnchor({ parts: [path("M0 0H4"), rect(0, 0, 10, 10)], details: [] }), { x: 5, y: 5 });
    assert.deepEqual(pieceAnchor({ parts: [path("M0 0H4")], details: [], label: { x: 1, y: 2 } }), { x: 1, y: 2 });
  });

  it("puts every slot's marker inside the drawing, and no two slots on the same point", () => {
    const drawings = slotDrawings({ ...DEFAULT_LAYOUT, caseFans: 0 });
    const points = BLUEPRINT_ORDER.map((slot) => slotAnchor(drawings[slot]));
    for (const point of points) {
      assert.ok(point);
      assert.ok(point.x > 0 && point.x < BLUEPRINT_WIDTH && point.y > 0 && point.y < BLUEPRINT_HEIGHT);
    }
    assert.equal(new Set(points.map((point) => `${point!.x},${point!.y}`)).size, points.length);
  });

  it("has no anchor for a slot with nothing to draw", () => {
    assert.equal(slotAnchor({ pieces: [] }), null);
    assert.equal(slotAnchor(undefined), null);
    assert.equal(calloutAnchor(undefined), null);
  });

  it("stands a callout on the top edge of the part, above the part's marker", () => {
    assert.deepEqual(shapeTop(rect(10, 20, 30, 40)), { x: 25, y: 20 });
    assert.deepEqual(shapeTop(circle(5, 30, 4)), { x: 5, y: 26 });
    const drawings = slotDrawings(DEFAULT_LAYOUT);
    for (const slot of ["GPU", "CPU", "PSU", "BOARD"]) {
      assert.ok(calloutAnchor(drawings[slot])!.y < slotAnchor(drawings[slot])!.y, slot);
    }
  });
});

describe("installedPiece", () => {
  it("reports the newest lit piece of a slot that gained one", () => {
    assert.deepEqual(installedPiece(snapshot({ RAM: [1, "A"], GPU: [0, ""] }), snapshot({ RAM: [2, "A"], GPU: [0, ""] })), { slot: "RAM", piece: 1 });
  });

  it("reports the first piece of a slot whose model was swapped", () => {
    assert.deepEqual(installedPiece(snapshot({ GPU: [1, "A"] }), snapshot({ GPU: [1, "B"] })), { slot: "GPU", piece: 0 });
  });

  it("reports nothing when a part is removed, on the first picture, or when nothing changed", () => {
    assert.equal(installedPiece(snapshot({ GPU: [1, "A"] }), snapshot({ GPU: [0, ""] })), null);
    assert.equal(installedPiece(new Map(), snapshot({ GPU: [1, "A"] })), null);
    assert.equal(installedPiece(snapshot({ GPU: [1, "A"] }), snapshot({ GPU: [1, "A"] })), null);
  });
});

describe("sparkVectors", () => {
  it("spreads the sparks around the part, alternating long and short", () => {
    const sparks = sparkVectors(8, 20);
    assert.equal(sparks.length, 8);
    const lengths = sparks.map((spark) => Math.round(Math.hypot(spark.x, spark.y)));
    assert.deepEqual(lengths, [20, 14, 20, 14, 20, 14, 20, 14]);
  });
});
