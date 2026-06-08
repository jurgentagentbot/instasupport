// Webhooks — outbound/inbound HTTP hooks. There's an internal API doorway for our
// own automation (gated by a shared secret), but no user-managed webhooks yet, so
// this screen is an honest placeholder rather than fake endpoint rows.
import Icon from '../../components/Icon';

export const dynamic = 'force-dynamic';

export default function WebhooksPage() {
  return (
    <>
      <div className="set-head">
        <h1>Webhooks</h1>
        <p>Let outside systems get notified of, or push in, ticket events.</p>
      </div>
      <div className="set-empty">
        <Icon name="sync" />
        <h2>Not configurable here yet</h2>
        <p>
          An internal API endpoint exists for our own automation (protected by a shared secret), but
          self-service webhooks you can add and manage from this screen haven&apos;t been built yet.
        </p>
      </div>
    </>
  );
}
