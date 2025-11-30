### Where do you coerce mins to a number and why there?
- Primary normalisation happens in `src/lib/fetchSessions.ts` when mapping the fetched JSON: `mins: Number(s.mins ?? 0)`. This centralises data shaping at the boundary so all consumers get consistent types.
- `src/components/SessionItem.tsx` also does `Number(session.mins ?? 0)` defensively when rendering, guarding against unexpected input and keeping the UI resilient if the backend/type changes.

### How did you implement the debounce and why did you choose that approach?
- Implemented a debounce in `src/lib/debounce.ts` using `setTimeout`/`clearTimeout` with preserved variadic args.
- Used via `useMemo` in `src/app/page.tsx` to debounce search input updates by 300ms. This avoids unnecessary state churn and re-computation while the user types, with minimal code and no external deps.

### If two sessions share the same popularity, what guarantees their relative order?
- `stableSortByPopularity` in `src/lib/sort.ts` decorates items with their original index and uses it as a tie-breaker, producing a stable sort that preserves original order for equal popularity.

### What’s your approach to accessibility for the toggle?
- Native checkbox inside a `<label>` for built-in keyboard and screen reader support.
- Dynamic `aria-label` conveys action: mark complete/incomplete.
- Focus-visible rings for clear focus indication.