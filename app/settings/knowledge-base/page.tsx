import { adminGraphql } from '@/lib/dataconnect-admin';
import KbPageRow from './KbPageRow';

export const dynamic = 'force-dynamic';

interface KbPage {
  notionPageId: string;
  pageTitle: string;
  pageUrl: string;
  lastSynced: string | null;
  chunks: { chunkIndex: number; content: string }[];
}

async function getKbPages(): Promise<KbPage[]> {
  const data = await adminGraphql<{
    kbChunks: { notionPageId: string; pageTitle: string; pageUrl: string; chunkIndex: number; content: string; syncedAt: string }[];
  }>(
    `query {
      kbChunks(limit: 10000) {
        notionPageId
        pageTitle
        pageUrl
        chunkIndex
        content
        syncedAt
      }
    }`,
  );

  const byPage = new Map<string, KbPage>();
  for (const chunk of data.kbChunks ?? []) {
    const existing = byPage.get(chunk.notionPageId);
    if (existing) {
      existing.chunks.push({ chunkIndex: chunk.chunkIndex, content: chunk.content });
      if (chunk.syncedAt && (!existing.lastSynced || chunk.syncedAt > existing.lastSynced)) {
        existing.lastSynced = chunk.syncedAt;
      }
    } else {
      byPage.set(chunk.notionPageId, {
        notionPageId: chunk.notionPageId,
        pageTitle: chunk.pageTitle,
        pageUrl: chunk.pageUrl,
        lastSynced: chunk.syncedAt ?? null,
        chunks: [{ chunkIndex: chunk.chunkIndex, content: chunk.content }],
      });
    }
  }

  for (const page of byPage.values()) {
    page.chunks.sort((a, b) => a.chunkIndex - b.chunkIndex);
  }

  return [...byPage.values()].sort((a, b) => a.pageTitle.localeCompare(b.pageTitle));
}

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default async function KnowledgeBasePage() {
  let pages: KbPage[] = [];
  let error: string | null = null;
  try {
    pages = await getKbPages();
  } catch (e) {
    error = e instanceof Error ? e.message : 'Unknown error';
  }

  return (
    <>
      <div className="set-head">
        <h1>Knowledge base</h1>
        <p>
          Notion pages synced into the app. The AI draft writer searches these to ground its replies.
          {pages.length > 0 && <> {pages.length} {pages.length === 1 ? 'page' : 'pages'} synced. Click a row to see its chunks.</>}
        </p>
      </div>

      {error && (
        <div className="set-card" style={{ padding: '16px 20px', color: 'var(--fg-danger, #c0392b)' }}>
          Could not load knowledge base: {error}
        </div>
      )}

      {!error && pages.length === 0 && (
        <div className="set-empty">
          <h2>No pages synced yet</h2>
          <p>Run the KB Sync workflow in n8n to pull Notion pages into the knowledge base.</p>
        </div>
      )}

      {pages.length > 0 && (
        <div className="set-card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-1)', background: 'var(--bg-app)' }}>
                <th style={thStyle}>Page title</th>
                <th style={{ ...thStyle, width: 80, textAlign: 'center' }}>Chunks</th>
                <th style={{ ...thStyle, width: 130 }}>Last synced</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p, i) => (
                <KbPageRow
                  key={p.notionPageId}
                  notionPageId={p.notionPageId}
                  pageTitle={p.pageTitle}
                  pageUrl={p.pageUrl}
                  chunkCount={p.chunks.length}
                  lastSynced={formatDate(p.lastSynced)}
                  chunks={p.chunks}
                  isLast={i === pages.length - 1}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

const thStyle: React.CSSProperties = {
  padding: '10px 20px',
  textAlign: 'left',
  fontWeight: 600,
  color: 'var(--fg-2)',
  fontSize: 12,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};
