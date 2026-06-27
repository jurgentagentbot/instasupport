// Users — the people who use this support hub. There's no separate users table
// yet, so we derive the list honestly from real signals via listAgents(): the
// agent signed in right now, sign-ins, and every distinct agent who has claimed
// a ticket (with how many). No invented teammates. The "assign to" dropdown in
// the inbox reads the exact same list, so the two can't drift.
import { getSessionUser } from '@/lib/auth';
import { listAgents } from '@/lib/tickets';

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  const user = await getSessionUser();
  const agents = await listAgents(user?.email);

  return (
    <>
      <div className="set-head">
        <h1>Users</h1>
        <p>Agents who use the hub — drawn from sign-ins and ticket claims.</p>
      </div>
      <div className="set-card">
        {agents.map(({ email, claimed }) => {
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
