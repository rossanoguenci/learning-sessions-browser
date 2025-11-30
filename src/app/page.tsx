'use client';

import React, {useEffect, useMemo, useRef, useState} from 'react';
import SessionItem from '@components/SessionItem';
import {fetchSessions, simulateErrorOnce} from '@lib/fetchSessions';
import {debounce} from '@lib/debounce';
import {stableSortByPopularity, type SortDir} from '@lib/sort';

import type {Session} from '@custom-types/session';

export default function Page() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [completed, setCompleted] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState('');
    const [sortDir, setSortDir] = useState<SortDir>('desc');

    const liveRef = useRef<HTMLDivElement>(null);

    async function load(ctrl = new AbortController()) {
        setLoading(true);
        setError(null);
        try {
            const data: Session[] = await fetchSessions({signal: ctrl.signal});
            setSessions(data);
        } catch (e: unknown) {
            if (e instanceof DOMException && e.name === 'AbortError') return;
            const message = e instanceof Error ? e.message : "Something went wrong";
            setError(message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const ac = new AbortController();
        load(ac).then();
        return () => ac.abort();
    }, []);

    // announce loading state changes politely
    useEffect(() => {
        if (!liveRef.current) return;
        liveRef.current.textContent = loading ? "Loading sessions…" : error ? "Error loading sessions" : "";
    }, [loading, error]);

    const debouncedSetQuery = useMemo(() => debounce((v: string) => setQuery(v), 300), []);

    const filteredSorted = useMemo(() => {
        const q = query.trim().toLowerCase();
        const filtered = q
            ? sessions.filter(s => s.title.toLowerCase().includes(q))
            : sessions.slice();
        return stableSortByPopularity(filtered, sortDir);
    }, [sessions, query, sortDir]);

    const onToggleCompleted = (id: string) => {
        setCompleted(prev => ({...prev, [id]: !prev[id]}));
    };

    const onRetry = () => {
        const ac = new AbortController();
        load(ac).then();
    };

    return (
        <main className="max-w-[800px] mx-auto p-4">
            <h1 className="font-black mb-2">Learning Sessions Browser</h1>

            <div className="flex justify-between items-center gap-2 mb-4">
                <label>
                    <span className="sr-only">Search by title</span>
                    <input
                        className="border border-gray-300 rounded px-2 py-1"
                        type="search"
                        placeholder="Search by title…"
                        onChange={(e) => debouncedSetQuery(e.target.value)}
                        aria-label="Search by title"
                    />
                </label>
                <button
                    className="cursor-pointer"
                    type="button"
                    onClick={() => setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))}
                    aria-pressed={sortDir === 'asc'}
                >
                    Sort: popularity {sortDir === 'asc' ? '↑' : '↓'}
                </button>
                <button
                    className="cursor-pointer"
                    type="button"
                    onClick={() => {
                        simulateErrorOnce();
                        onRetry();
                    }}>
                    Simulate error on next load
                </button>
            </div>

            <div role="status" aria-live="polite" className="sr-only" ref={liveRef}/>


            <section aria-busy={loading}>
                {loading && <p>Loading…</p>}

                {error && (
                    <div role="alert">
                        <p>We couldn’t load sessions. Please try again.</p>
                        <button type="button" onClick={onRetry}>Retry</button>
                    </div>
                )}

                {!loading && !error && filteredSorted.length === 0 && (
                    <p>No sessions match your search.</p>
                )}

                {!loading && !error && filteredSorted.length > 0 && (
                    <ul role="list" className="list-none p-0 m-0 grid gap-3">
                        {filteredSorted.map(s => (
                            <SessionItem
                                key={s.id}
                                session={s}
                                completed={Boolean(completed[s.id])}
                                onToggle={onToggleCompleted}
                                highlight={query}
                            />
                        ))}
                    </ul>
                )}
            </section>
        </main>
    );
}