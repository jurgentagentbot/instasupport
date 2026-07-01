'use client';

// Suggestions overview (PRD: LABELLING_AND_CATEGORISATION).
// Lists every ticket where subcategory = "suggestion", with priority and Linear link.

import { useState } from 'react';
import { Conversation } from '@/lib/mockData';

export default function SuggestionsView({
  data,
  onSelect,
}: {
  data: Conversation[];
  onSelect: (id: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'worth_pursuing' | 'nice_to_have'>('all');

  const suggestions = data.filter((c) => c.subcategory === 'suggestion');
  const filtered =
    filter === 'all'
      ? suggestions
      : suggestions.filter((c) => c.suggestionPriority === filter);

  return (
    <div className="mb-suggestions">
      <div className="mb-suggestions__head">
        <h2>Suggestions</h2>
        <select
          className="mb-suggestions__filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
        >
          <option value="all">All</option>
          <option value="worth_pursuing">Worth pursuing</option>
          <option value="nice_to_have">Nice-to-have</option>
        </select>
      </div>
      <table className="mb-suggestions__table">
        <thead>
          <tr>
            <th>Priority</th>
            <th>Suggestion (from ticket)</th>
            <th>Linear</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={3} style={{ textAlign: 'center', color: 'var(--fg-3)', padding: 24 }}>
                No suggestions{filter !== 'all' ? ' with this priority' : ''}.
              </td>
            </tr>
          ) : (
            filtered.map((c) => (
              <tr key={c.id} onClick={() => onSelect(c.id)} style={{ cursor: 'pointer' }}>
                <td>
                  {c.suggestionPriority === 'worth_pursuing' ? (
                    <span className="mb-sugg-prio mb-sugg-prio--wp">● worth pursuing</span>
                  ) : c.suggestionPriority === 'nice_to_have' ? (
                    <span className="mb-sugg-prio mb-sugg-prio--nth">○ nice-to-have</span>
                  ) : (
                    <span className="mb-sugg-prio mb-sugg-prio--none">—</span>
                  )}
                </td>
                <td>{c.preview}</td>
                <td>
                  {c.linearIssueKey && c.linearIssueUrl ? (
                    <a
                      href={c.linearIssueUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      🔗 {c.linearIssueKey}
                    </a>
                  ) : (
                    <span style={{ color: 'var(--fg-3)' }}>(link…)</span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
