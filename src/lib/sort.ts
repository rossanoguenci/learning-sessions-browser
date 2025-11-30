import type { Session } from "@custom-types/session";

/**
 * Direction for sorting.
 */
export type SortDir = 'asc' | 'desc';

/**
 * Stably sorts sessions by their popularity field.
 *
 * Stability means that items with equal popularity keep their original order.
 * This is achieved by pairing each item with its initial index and using it as
 * a tie‑breaker in the comparator.
 *
 * @param items - Array of Session objects to sort.
 * @param dir - Sort direction; 'asc' for low -> high, 'desc' for high -> low. Defaults to 'desc'.
 * @returns A new array of sessions sorted by popularity, original array is not mutated.
 */
export function stableSortByPopularity(items: Session[], dir: SortDir = 'desc'): Session[] {
    const mult = dir === 'asc' ? 1 : -1;
    return items
        .map((v, i) => ({ v, i }))
        .sort((a, b) => (a.v.popularity - b.v.popularity) * mult || a.i - b.i)
        .map(({ v }) => v);
}