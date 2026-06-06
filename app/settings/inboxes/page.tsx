// Inboxes — the channels tickets arrive on. There's exactly one today: the Gmail
// support mailbox. We show it with live counts (total tickets, and how many are
// still open) pulled straight from the database.
import { listTickets } from '@/lib/tickets';

export const dynamic = 'force-dynamic';

export default async function InboxesPage() {
  const tickets = await listTickets();
  const total = tickets.length;
  const open = tickets.filter((t) => t.status !== 'resolved' && t.status !== 'archived').length;

  return (
    <>
      <div className="set-head">
        <h1>Inboxes</h1>
        <p>Channels that feed tickets into the queue.</p>
      </div>
      <div className="set-card">
        <div className="set-row">
          <div className="set-row__value" style={{ flex: 1 }}>
            Email
            <span className="sub">Gmail support mailbox</span>
          </div>
          <div className="set-row__end">
            <span className="set-pill is-on">Active</span>
          </div>
        </div>
        <div className="set-row">
          <div className="set-row__label">Total tickets</div>
          <div className="set-row__value">{total}</div>
        </div>
        <div className="set-row">
          <div className="set-row__label">Open tickets</div>
          <div className="set-row__value">{open}</div>
        </div>
      </div>
    </>
  );
}
