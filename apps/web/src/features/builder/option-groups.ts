import type { Schemas } from "@rigx/api-client";
import { parseCondition, type Condition } from "../../lib/condition.ts";

type Option = Schemas["BuilderOptionView"];

/** Why a choice cannot be picked: no copy left, it clashes with the parts already chosen, or its slot (storage) already holds all it can. */
export type ChoiceBlock = "unavailable" | "incompatible" | "full";

export interface Choice {
  code: string;
  condition: Condition;
  /** The price the visitor sees for this choice (in-build or alone, as the build will be priced). */
  price: number;
  /** How much cheaper this part is inside a build compared to buying alone. */
  inBuildSavings: number;
  /** Units currently available in stock. */
  available: number;
  warrantyLabel: string | null;
  selected: boolean;
  block: ChoiceBlock | null;
  issues: Schemas["BuilderIssue"][];
}

/** One model with its جديد and مستعمل choices; a condition the store does not have for the model is `null`. */
export interface OptionGroup {
  key: string;
  modelName: string;
  thumbnailStorageKey: string | null;
  specs: Readonly<Record<string, string>>;
  new: Choice | null;
  used: Choice | null;
}

const POWER_KEYS = new Set(["power_w", "wattage", "tdp"]);
const PRIORITY_SPEC_KEYS = [
  "socket", "memory_type", "cores", "vram", "capacity", "speed",
  "form_factor", "efficiency", "cooler_type", "interface", "chipset", "bus"
];

function toChoice(option: Option, selectedCodes: ReadonlySet<string>, inBuildPrice: boolean, slotFull: boolean): Choice | null {
  const condition = parseCondition(option.item.condition);
  if (!condition) return null;
  const selected = selectedCodes.has(option.item.code);
  const block: ChoiceBlock | null = selected ? null : slotFull ? "full" : !option.isAvailable ? "unavailable" : !option.isCompatible ? "incompatible" : null;
  const price = inBuildPrice ? option.item.prices.inBuild : option.item.prices.alone;
  const inBuildSavings = inBuildPrice ? Math.max(0, option.item.prices.alone - option.item.prices.inBuild) : 0;
  return {
    code: option.item.code,
    condition,
    price,
    inBuildSavings,
    available: typeof option.item.available === "number" ? option.item.available : (option.isAvailable ? 1 : 0),
    warrantyLabel: option.item.warrantyLabel,
    selected,
    block,
    issues: option.issues
  };
}

/** Filters out sold-out / unavailable parts completely from the PC Builder, keeping any currently selected code visible. */
export function filterInStockOptions(options: readonly Option[], selectedCodes: ReadonlySet<string>): Option[] {
  return options.filter((option) => {
    if (selectedCodes.has(option.item.code)) return true;
    if (!option.isAvailable) return false;
    if (typeof option.item.available === "number" && option.item.available <= 0) return false;
    return true;
  });
}

/** The more useful of two units of the same model and condition: the chosen one, then pickable ones, then the cheaper. */
function better(candidate: Choice, current: Choice): boolean {
  const rank = (choice: Choice) => (choice.selected ? 0 : choice.block === null ? 1 : choice.block === "incompatible" ? 2 : 3);
  return rank(candidate) !== rank(current) ? rank(candidate) < rank(current) : candidate.price < current.price;
}

/** Groups the API's options (one per stock item) by model, in the order models first appear; `slotFull` locks every choice that is not already chosen. */
export function groupOptions(options: readonly Option[], selectedCodes: ReadonlySet<string>, inBuildPrice: boolean, slotFull = false): OptionGroup[] {
  const groups = new Map<string, OptionGroup>();
  for (const option of options) {
    const choice = toChoice(option, selectedCodes, inBuildPrice, slotFull);
    if (!choice) continue;
    const key = option.item.modelName.trim().toLowerCase();
    const group = groups.get(key) ?? { key, modelName: option.item.modelName, thumbnailStorageKey: null, specs: {}, new: null, used: null };
    group.thumbnailStorageKey ??= option.item.thumbnailStorageKey;
    if (Object.keys(group.specs).length === 0 && option.item.specs && Object.keys(option.item.specs).length > 0) {
      group.specs = option.item.specs;
    }
    const slot = choice.condition === "New" ? "new" : "used";
    const current = group[slot];
    if (!current || better(choice, current)) group[slot] = choice;
    groups.set(key, group);
  }
  return [...groups.values()];
}

/** Separates models that have at least one compatible/selected choice from models whose choices all conflict with the build. */
export function partitionGroupsByCompatibility(groups: readonly OptionGroup[]): {
  compatible: OptionGroup[];
  incompatible: OptionGroup[];
} {
  const compatible: OptionGroup[] = [];
  const incompatible: OptionGroup[] = [];
  for (const group of groups) {
    const choices = [group.new, group.used].filter((c): c is Choice => c !== null);
    const hasUsable = choices.some((c) => c.selected || c.block === null || c.block === "full");
    if (hasUsable) compatible.push(group);
    else incompatible.push(group);
  }
  return { compatible, incompatible };
}

/** Extracts wattage (`65W`, `650W`) and up to 4 concise hardware spec chips for display inside `OptionRow`. */
export function extractHardwareHighlights(
  specs: Readonly<Record<string, string>>,
  specNames: Readonly<Record<string, string>>
): { watts: number | null; chips: { key: string; label: string; value: string }[] } {
  let watts: number | null = null;
  for (const [rawKey, rawVal] of Object.entries(specs)) {
    if (!rawVal) continue;
    if (POWER_KEYS.has(rawKey.trim().toLowerCase())) {
      const match = rawVal.match(/(\d{1,4})/);
      if (match) {
        const parsed = Number(match[1]);
        if (parsed > 0) watts = parsed;
      }
    }
  }

  const entries = Object.entries(specs).filter(([k, v]) => Boolean(v && v.trim()) && !POWER_KEYS.has(k.trim().toLowerCase()));
  entries.sort(([a], [b]) => {
    const ia = PRIORITY_SPEC_KEYS.indexOf(a.toLowerCase());
    const ib = PRIORITY_SPEC_KEYS.indexOf(b.toLowerCase());
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

  const chips = entries.slice(0, 4).map(([key, value]) => ({
    key,
    label: specNames[key] ?? key,
    value: value.trim()
  }));

  return { watts, chips };
}
