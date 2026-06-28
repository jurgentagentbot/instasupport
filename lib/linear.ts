// Read-only Linear access for the Bug → Linear loop-back (see
// PRDs/BUG_TO_LINEAR.md). We only READ issue status here — the create side lives
// in the n8n bug-writer workflow. Uses a read-only Linear API key
// (LINEAR_READ_KEY); on a missing key or any error we return [] so the board
// still renders and "unknown" is treated as "not done yet" (graceful
// degradation, mirroring lib/hubspot). Server-only.

const LINEAR_GRAPHQL = 'https://api.linear.app/graphql';

// Look up several issues at once by id and read their workflow-state name.
const ISSUE_STATUSES_QUERY = `
  query IssueStatuses($ids: [ID!]!) {
    issues(filter: { id: { in: $ids } }) {
      nodes { id state { name } }
    }
  }`;

export interface IssueStatus {
  id: string;
  statusName: string;
}

type IssuesResponse = {
  data?: { issues?: { nodes?: { id?: unknown; state?: { name?: unknown } | null }[] } };
};

// Current Linear status name for each issue id. Returns [] when the key is unset
// or Linear errors. Linear personal API keys are sent as the raw Authorization
// header value (no "Bearer" prefix).
export async function getStatuses(issueIds: string[]): Promise<IssueStatus[]> {
  if (issueIds.length === 0) return [];
  const key = process.env.LINEAR_READ_KEY;
  if (!key) return [];
  try {
    const res = await fetch(LINEAR_GRAPHQL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: key },
      body: JSON.stringify({ query: ISSUE_STATUSES_QUERY, variables: { ids: issueIds } }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as IssuesResponse;
    const nodes = json?.data?.issues?.nodes ?? [];
    const out: IssueStatus[] = [];
    for (const n of nodes) {
      if (n && typeof n.id === 'string' && n.state && typeof n.state.name === 'string') {
        out.push({ id: n.id, statusName: n.state.name });
      }
    }
    return out;
  } catch {
    return [];
  }
}
