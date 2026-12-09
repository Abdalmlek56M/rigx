/** Table sort state: a column key and a direction (null = the API's default order). Pure, so it is tested. */
export type SortDirection = "asc" | "desc";

export interface SortState {
  key: string;
  direction: SortDirection;
}

/** Clicking a header: a new column sorts ascending, the same column flips, and a third click clears the sort. */
export function nextSort(current: SortState | null, key: string): SortState | null {
  if (!current || current.key !== key) return { key, direction: "asc" };
  return current.direction === "asc" ? { key, direction: "desc" } : null;
}

/** The `aria-sort` of a column header. */
export function ariaSort(current: SortState | null, key: string): "ascending" | "descending" | "none" {
  if (!current || current.key !== key) return "none";
  return current.direction === "asc" ? "ascending" : "descending";
}
