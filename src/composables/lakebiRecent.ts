// Recently opened LakeBI objects, per browser (a convenience, DESIGN.md "State").
export interface RecentItem {
  warehouseId: string;
  /** Namespace path joined with \x1F. */
  namespace: string;
  name: string;
  kind: 'report' | 'model' | 'view';
  at: number;
}
const KEY = 'lakebi.recent';
const MAX = 12;

export function recentItems(): RecentItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as RecentItem[];
  } catch {
    return [];
  }
}
export function rememberRecent(item: Omit<RecentItem, 'at'>) {
  try {
    const same = (r: RecentItem) =>
      r.warehouseId === item.warehouseId &&
      r.namespace === item.namespace &&
      r.name === item.name &&
      r.kind === item.kind;
    const next = [
      { ...item, at: Date.now() },
      ...recentItems().filter((r) => !same(r as RecentItem)),
    ].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // not remembered
  }
}
