import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractHardwareHighlights,
  filterInStockOptions,
  groupOptions,
  partitionGroupsByCompatibility
} from "./option-groups.ts";

type Options = Parameters<typeof groupOptions>[0];

interface Spec {
  code: string;
  model?: string;
  condition?: string;
  alone?: number;
  inBuild?: number;
  available?: boolean;
  stockCount?: number;
  compatible?: boolean;
  thumb?: string | null;
  specs?: Record<string, string>;
}

const options = (specs: Spec[]): Options =>
  specs.map((spec) => ({
    item: {
      code: spec.code,
      modelName: spec.model ?? "RTX 4060",
      condition: spec.condition ?? "New",
      warrantyLabel: null,
      thumbnailStorageKey: spec.thumb ?? null,
      available: spec.stockCount ?? (spec.available === false ? 0 : 1),
      specs: spec.specs ?? {},
      prices: { alone: spec.alone ?? 100, withBoard: 90, inBuild: spec.inBuild ?? 80 }
    },
    issues: [],
    isAvailable: spec.available ?? true,
    isCompatible: spec.compatible ?? true
  })) as unknown as Options;

describe("groupOptions", () => {
  it("puts new and used units of one model in one group, keyed case-insensitively", () => {
    const groups = groupOptions(options([{ code: "RX-1" }, { code: "RX-2", model: " rtx 4060 ", condition: "Used" }]), new Set(), false);
    assert.equal(groups.length, 1);
    assert.deepEqual([groups[0]?.new?.code, groups[0]?.used?.code], ["RX-1", "RX-2"]);
  });
  it("keeps first-appearance order and leaves a missing condition null", () => {
    const groups = groupOptions(options([{ code: "RX-1", model: "B" }, { code: "RX-2", model: "A" }]), new Set(), false);
    assert.deepEqual(groups.map((group) => group.modelName), ["B", "A"]);
    assert.equal(groups[0]?.used, null);
  });
  it("skips options with an unknown condition", () => {
    assert.deepEqual(groupOptions(options([{ code: "RX-1", condition: "Refurbished" }]), new Set(), false), []);
  });
  it("shows the in-build or the alone price", () => {
    const list = options([{ code: "RX-1", alone: 100, inBuild: 80 }]);
    assert.equal(groupOptions(list, new Set(), true)[0]?.new?.price, 80);
    assert.equal(groupOptions(list, new Set(), false)[0]?.new?.price, 100);
  });
  it("flags unavailable before incompatible, and never blocks the selected one", () => {
    const list = options([
      { code: "RX-1", available: false, compatible: false },
      { code: "RX-2", model: "B", compatible: false },
      { code: "RX-3", model: "C", available: false }
    ]);
    const groups = groupOptions(list, new Set(["RX-3"]), false);
    assert.equal(groups[0]?.new?.block, "unavailable");
    assert.equal(groups[1]?.new?.block, "incompatible");
    assert.deepEqual([groups[2]?.new?.selected, groups[2]?.new?.block], [true, null]);
  });
  it("locks every choice that is not chosen once the slot is full (storage), and keeps the chosen ones open to be removed", () => {
    const list = options([{ code: "RX-1" }, { code: "RX-2", model: "B" }, { code: "RX-3", model: "C", available: false }]);
    const groups = groupOptions(list, new Set(["RX-1"]), false, true);
    assert.deepEqual(groups.map((group) => group.new?.block), [null, "full", "full"]);
    assert.equal(groups[0]?.new?.selected, true);
    assert.deepEqual(groupOptions(list, new Set(["RX-1"]), false).map((group) => group.new?.block), [null, null, "unavailable"]);
  });
  it("prefers the selected unit, then pickable, then incompatible, then unavailable, then cheaper", () => {
    const pick = (specs: Spec[], selected: string[] = []) => groupOptions(options(specs), new Set(selected), false)[0]?.new?.code;
    assert.equal(pick([{ code: "RX-1", available: false }, { code: "RX-2", compatible: false }]), "RX-2");
    assert.equal(pick([{ code: "RX-1", compatible: false }, { code: "RX-2", alone: 500 }]), "RX-2");
    assert.equal(pick([{ code: "RX-1", alone: 300 }, { code: "RX-2", alone: 200 }]), "RX-2");
    assert.equal(pick([{ code: "RX-1", alone: 100 }, { code: "RX-2", alone: 900 }], ["RX-2"]), "RX-2");
  });
  it("takes the first thumbnail it finds and returns nothing for no options", () => {
    const groups = groupOptions(options([{ code: "RX-1" }, { code: "RX-2", thumb: "t2" }, { code: "RX-3", thumb: "t3" }]), new Set(), false);
    assert.equal(groups[0]?.thumbnailStorageKey, "t2");
    assert.deepEqual(groupOptions([], new Set(), false), []);
  });
});

describe("filterInStockOptions", () => {
  it("hides sold-out items unless their code is currently selected in the build", () => {
    const list = options([
      { code: "RX-1", available: true, stockCount: 3 },
      { code: "RX-2", available: false, stockCount: 0 },
      { code: "RX-3", available: true, stockCount: 0 },
      { code: "RX-4", available: false, stockCount: 0 }
    ]);
    assert.deepEqual(filterInStockOptions(list, new Set(["RX-4"])).map((o) => o.item.code), ["RX-1", "RX-4"]);
  });
});

describe("partitionGroupsByCompatibility", () => {
  it("puts compatible or currently selected groups first and isolates conflicting models", () => {
    const list = options([
      { code: "RX-1", model: "Conflict Only", compatible: false },
      { code: "RX-2", model: "Compatible New", compatible: true },
      { code: "RX-3", model: "Mixed Model", condition: "New", compatible: false },
      { code: "RX-4", model: "Mixed Model", condition: "Used", compatible: true },
      { code: "RX-5", model: "Selected Conflict", compatible: false }
    ]);
    const groups = groupOptions(list, new Set(["RX-5"]), false);
    const { compatible, incompatible } = partitionGroupsByCompatibility(groups);
    assert.deepEqual(compatible.map((g) => g.modelName), ["Compatible New", "Mixed Model", "Selected Conflict"]);
    assert.deepEqual(incompatible.map((g) => g.modelName), ["Conflict Only"]);
  });
});

describe("extractHardwareHighlights", () => {
  it("extracts wattage badge separately and prioritizes up to 4 readable spec chips", () => {
    const result = extractHardwareHighlights(
      {
        power_w: "65 W",
        cores: "8 Cores",
        socket: "AM4",
        memory_type: "DDR4",
        vram: "8GB",
        capacity: "1TB",
        brand_extra: "Boxed"
      },
      { socket: "السوكيت", memory_type: "الرام", cores: "الأنوية", capacity: "السعة" }
    );
    assert.equal(result.watts, 65);
    assert.equal(result.chips.length, 4);
    assert.deepEqual(result.chips.map((c) => [c.key, c.label, c.value]), [
      ["socket", "السوكيت", "AM4"],
      ["memory_type", "الرام", "DDR4"],
      ["cores", "الأنوية", "8 Cores"],
      ["vram", "vram", "8GB"]
    ]);
  });
});
