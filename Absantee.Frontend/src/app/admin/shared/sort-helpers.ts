export type SortDirection = 'asc' | 'desc';

export interface SortState<T> {
  field: keyof T | '';
  direction: SortDirection;
}

/**
 * Toggle sort state when a column header is clicked.
 * - If clicking the same field, flip direction.
 * - If clicking a new field, start with ascending.
 */
export function toggleSort<T>(state: SortState<T>, field: keyof T): SortState<T> {
  if (state.field === field) {
    return { field, direction: state.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { field, direction: 'asc' };
}

/**
 * Returns a sorted copy of the given list using the provided sort state.
 * Handles strings, numbers and null/undefined gracefully.
 */
export function sortList<T>(list: T[], state: SortState<T>): T[] {
  if (!state.field) return [...list];
  const dir = state.direction === 'asc' ? 1 : -1;

  return [...list].sort((a: any, b: any) => {
    const va = a[state.field as any];
    const vb = b[state.field as any];

    // Null / undefined handling
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;

    // String compare (locale aware)
    if (typeof va === 'string' || typeof vb === 'string') {
      return va.toString().localeCompare(vb.toString(), undefined, { numeric: true }) * dir;
    }

    // Numeric / generic compare
    if (va > vb) return dir;
    if (va < vb) return -dir;
    return 0;
  });
}
