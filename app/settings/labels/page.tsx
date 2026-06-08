// Labels — the categories tickets actually carry. These come from the AI
// classifier (the `classification` field on a ticket), so we show the labels in
// real use with how many tickets have each. There's no label-management UI yet
// (adding/renaming would need the classifier to agree), so this is read-only.
import { listTickets } from '@/lib/tickets';

export const dynamic = 'force-dynamic';

// Colours for the known classifier labels; anything else falls back to grey.
const LABEL_COLOR: Record<string, string> = {
  product_support: '#5996D4',
  legal: '#473C7A',
  spam: '#7A869A',
  other: '#7A869A',
};

export default async function LabelsPage() {
  const tickets = await listTickets();

  const counts = new Map<string, number>();
  for (const t of tickets) {
    if (t.classification) counts.set(t.classification, (counts.get(t.classification) ?? 0) + 1);
  }
  const labels = [...counts.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <>
      <div className="set-head">
        <h1>Labels</h1>
        <p>Categories applied to tickets by the AI classifier.</p>
      </div>
      {labels.length === 0 ? (
        <div className="set-empty">
          <h2>No labels yet</h2>
          <p>
            Labels appear here once the AI classifier has tagged tickets. Run a sync and let
            classification run, then check back.
          </p>
        </div>
      ) : (
        <div className="set-card">
          <div className="set-chips">
            {labels.map(([name, count]) => (
              <span className="set-chip" key={name}>
                <span className="dot" style={{ background: LABEL_COLOR[name] ?? '#7A869A' }} />
                {name}
                <span className="count">{count}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
