// Integrations — the outside services this hub talks to. Gmail is genuinely
// connected today (every ticket is read from it). HubSpot and Notion are named
// in the PRDs but not wired yet, so they're shown honestly as "Planned".

export const dynamic = 'force-dynamic';

const INTEGRATIONS: { name: string; desc: string; status: 'on' | 'planned' }[] = [
  { name: 'Gmail', desc: 'Reads the support mailbox and sends replies.', status: 'on' },
  { name: 'HubSpot', desc: 'Contact enrichment for incoming tickets.', status: 'planned' },
  { name: 'Notion', desc: 'Knowledge base for AI-drafted replies.', status: 'planned' },
];

export default function IntegrationsPage() {
  return (
    <>
      <div className="set-head">
        <h1>Integrations</h1>
        <p>Outside services connected to the support hub.</p>
      </div>
      <div className="set-card">
        {INTEGRATIONS.map((i) => (
          <div className="set-row" key={i.name}>
            <div className="set-row__value" style={{ flex: 1 }}>
              {i.name}
              <span className="sub">{i.desc}</span>
            </div>
            <div className="set-row__end">
              {i.status === 'on' ? (
                <span className="set-pill is-on">Connected</span>
              ) : (
                <span className="set-pill is-off">Planned</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
