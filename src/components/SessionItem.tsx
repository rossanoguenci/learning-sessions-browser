import React from 'react';
import type {Session} from '@custom-types/session';

/**
 * Props for the SessionItem component.
 *
 * - `completed` determines the state of the checkbox UI.
 * - `onToggle` is invoked with the session id when the checkbox state changes.
 * - `highlight` (optional) is a search term that will be highlighted in the title.
 */
type Props = {
    session: Session;
    completed: boolean;
    onToggle: (id: string) => void;
    highlight?: string; // search term
};

/**
 * Highlights the first occurrence of `term` within `text` using a <mark> tag.
 * Case-insensitive search; if `term` is not present, returns the original text.
 */
function highlightText(text: string, term: string) {
    if (!term) return text;
    const idx = text.toLowerCase().indexOf(term.toLowerCase());
    if (idx === -1) return text;
    return (
        <>
            {text.slice(0, idx)}
            <mark>{text.slice(idx, idx + term.length)}</mark>
            {text.slice(idx + term.length)}
        </>
    );
}

/**
 * Renders a single learning session row with metadata and a completion toggle.
 *
 * Accessibility notes:
 * - Labels and aria attributes are provided for screen reader clarity.
 * - The checkbox announces whether it will mark the session complete/incomplete.
 */
export default function SessionItem({session, completed, onToggle, highlight}: Props) {
    const tags = session.tags?.length ? session.tags.join(', ') : '-';
    const difficulty = session.difficulty ?? 'N/A';
    const mins = Number(session.mins ?? 0);

    return (
        <li className="border border-gray-300 rounded-lg p-3 bg-card-background" role="listitem">

            <h2 className="m-0 mb-2 font-bold">{highlight ? highlightText(session.title, highlight) : session.title}</h2>

            <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-3.5 items-center">
                <div className="tags">Tag: <span className="italic" aria-label="tags">{tags}</span></div>
                <div className="mins">Duration: <span className="" aria-label="minutes">{mins} min</span></div>
                <div className="difficulty">Difficulty: <span className="" aria-label="difficulty">{difficulty}</span>
                </div>
                <div className="popularity">Popularity: <span className=""
                                                              aria-label="popularity">{session.popularity}</span></div>

                <label className="inline-flex items-center gap-1">
                    <input
                        type="checkbox"
                        checked={completed}
                        onChange={() => onToggle(session.id)}
                        aria-label={`Mark ${session.title} ${completed ? 'incomplete' : 'complete'}`}
                        className="
                          size-4
                          accent-green-700
                          rounded
                          border border-gray-300
                          focus-visible:ring-2 focus-visible:ring-blue-500
                          focus-visible:ring-offset-2 focus-visible:ring-offset-background
                          disabled:opacity-50 disabled:cursor-not-allowed
                        "
                    />
                    <span>Completed</span>
                </label>
            </div>
        </li>
    );
}