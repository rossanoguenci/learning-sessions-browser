import type { Session } from '@custom-types/session';

/**
 * Internal flag used to simulate a failure on the next fetch call.
 */
let shouldFailNextFetch = false;

/**
 * Causes the next call to {@link fetchSessions} to throw an error.
 * Useful in development to verify error handling and UI states.
 */
export function simulateErrorOnce() { shouldFailNextFetch = true; }

/**
 * Resolves after the specified number of milliseconds, abortable via AbortSignal.
 *
 * @param ms - Milliseconds to wait.
 * @param signal - Optional AbortSignal to cancel the wait. Rejects with DOMException('AbortError') if aborted.
 */
function sleep(ms: number, signal?: AbortSignal) {
    return new Promise<void>((res, rej) => {
        const t = setTimeout(res, ms);
        if (signal) {
            const onAbort = () => { clearTimeout(t); rej(new DOMException('Aborted', 'AbortError')); };
            if (signal.aborted) onAbort();
            else signal.addEventListener('abort', onAbort, { once: true });
        }
    });
}

/**
 * Fetches learning sessions from the public JSON endpoint, with a small artificial delay.
 *
 * Behaviour and guarantees:
 * - Adds a ~500ms delay to simulate network latency; delay is abortable.
 * - If {@link simulateErrorOnce} was called beforehand, this function throws once and resets the flag.
 * - Coerces the `mins` field of each session to a number.
 *
 * Errors:
 * - Throws DOMException('AbortError') if the provided signal is aborted before completion.
 * - Throws a generic Error for network failures or non-OK responses.
 *
 * @param opts - Option object.
 * @param opts.signal - Optional AbortSignal to cancel the request and delay.
 * @returns A promise that resolves to an array of normalised Session objects.
 */
export async function fetchSessions(opts: { signal?: AbortSignal } = {}) {
    const { signal } = opts;
    // 500ms artificial delay
    await sleep(500, signal);

    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    if (shouldFailNextFetch) {
        shouldFailNextFetch = false;
        throw new Error('Simulated error');
    }

    const res = await fetch('/sessions.json', { signal, cache: 'no-store' });
    if (!res.ok) throw new Error('Network error');
    const raw: Session[] = await res.json();
    return raw.map(s => ({ ...s, mins: Number(s.mins ?? 0) })); // coerce mins
}