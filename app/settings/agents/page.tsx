// Agents (n8n) — automation that runs against tickets. The AI classifier already
// runs in n8n today, but it's configured inside n8n, not here. There's nothing
// to manage from this screen yet, so we say so plainly rather than fake controls.
import Icon from '../../components/Icon';

export const dynamic = 'force-dynamic';

export default function AgentsPage() {
  return (
    <>
      <div className="set-head">
        <h1>Agents (n8n)</h1>
        <p>Automated workflows that triage and draft replies for tickets.</p>
      </div>
      <div className="set-empty">
        <Icon name="auto_awesome" />
        <h2>Managed in n8n for now</h2>
        <p>
          The AI classifier already runs as an n8n workflow and writes labels onto tickets, but it
          is set up inside n8n — not from here. Managing agents from this screen isn&apos;t built yet.
        </p>
      </div>
    </>
  );
}
