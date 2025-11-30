/**
 * Creates a debounced version of the provided function.
 *
 * The debounced function postpones invoking `fn` until after `wait` milliseconds
 * have elapsed since the last time the debounced function was called. Calls made
 * during the wait window reset the timer so only the last invocation runs.
 *
 * Notes:
 * - Only the trailing call is executed (no leading call).
 * - The returned function preserves the argument types of `fn` via a variadic tuple.
 *
 * @typeParam A - Tuple of argument types accepted by `fn`.
 * @param fn - Function to debounce.
 * @param wait - Delay in milliseconds to wait after the most recent call before invoking `fn`. Defaults to 300 ms.
 * @returns A new function that debounce calls `fn`.
 */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, wait = 300) {
    let t: ReturnType<typeof setTimeout> | undefined;
    return (...args: A) => {
        if (t) {
            clearTimeout(t);
        }
        t = setTimeout(() => fn(...args), wait);
    };
}