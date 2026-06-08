// Users — the people who use this support hub. There's no separate users table
// yet, so we derive the list honestly from real signals: the agent signed in
// right now, plus every distinct agent who has claimed a ticket (with how many
// they've claimed). No invented teammates.
import { getSessionUser } from '@/lib/auth';
import { listTickets } from '@/lib/tickets';

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  const [user, tickets] = await Promise.all([getSessionUser(), listTickets()]);

  // Count claims per agent email (claimedBy is the agent's email, or null).
  const claims = new Map<string, number>();
  for (const t of tickets) {
    if (t.claimedBy) claims.set(t.claimedBy, (claims.get(t.claimedBy) ?? 0) + 1);
  }

  // The full set of known agents = whoever has claimed + whoever is signed in.
  const emails = new Set<string>(claims.keys());
  if (user) emails.add(user.email);
  const agents = [...emails].sort();

  return (
    <>
      <div className="set-head">
        <h1>Users</h1>
        <p>Agents who use the hub — drawn from sign-ins and ticket claims.</p>
      </div>
      <div className="set-card">
        {agents.map((email) => {
          const claimed = claims.get(email) ?? 0;
          const isYou = email === user?.email;
          return (
            <div className="set-row" key={email}>
              <div className="set-row__value" style={{ flex: 1 }}>
                {email}
                {isYou && <span className="sub">You</span>}
              </div>
              <div className="set-row__end">
                <span className="set-pill is-off">
                  {claimed} {claimed === 1 ? 'ticket' : 'tickets'} claimed
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
