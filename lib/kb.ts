// Knowledge-base operations: store Notion help pages as searchable chunks and
// find the chunks most relevant to a ticket (the RAG retrieval step, Phase 4).
//
// The n8n kb-sync workflow fetches page TEXT from Notion and posts it to
// /api/internal/kb; everything careful happens here: slicing pages into chunks,
// computing embeddings, idempotent storage, and similarity search. Server-only
// (pulls in the admin DB client).
//
// Embeddings: Data Connect's built-in `_embed` (Vertex AI) computes the vector
// inside the database call — no API key in the app, and the SAME pinned model
// is used on insert and query, so stored chunks and search queries can never
// drift onto incompatible "meaning maps". Change the model ONLY by changing
// EMBEDDING_MODEL (and re-syncing the whole KB so all vectors match).

import { adminGraphql } from './dataconnect-admin';

const EMBEDDING_MODEL = 'text-embedding-005';

// Data Connect caps list reads at 100 rows unless told otherwise; the KB will
// easily exceed that, so every whole-table read says how much it really wants.
const MAX_KB_ROWS = 10_000;

// ~650 tokens per chunk (≈4 chars/token), ~10% overlap so a sentence cut at a
// boundary still appears whole in one of its neighbours.
const CHUNK_CHARS = 2600;
const OVERLAP_CHARS = 260;

export interface KbChunkHit {
  id: string;
  notionPageId: string;
  pageTitle: string;
  pageUrl: string;
  chunkIndex: number;
  content: string;
}

export interface KbPage {
  notionPageId: string;
  pageTitle: string;
  pageUrl: string;
}

// ── Queries / mutations ────────────────────────────────────────────────────

const DELETE_CHUNKS_BY_PAGE = `
  mutation DeleteChunksByPage($notionPageId: String!) {
    kbChunk_deleteMany(where: { notionPageId: { eq: $notionPageId } })
  }`;

// embedding_embed computes the vector server-side from the chunk's own text.
const INSERT_CHUNK = `
  mutation InsertKbChunk(
    $notionPageId: String!, $pageTitle: String!, $pageUrl: String!,
    $chunkIndex: Int!, $content: String!
  ) {
    kbChunk_insert(data: {
      notionPageId: $notionPageId
      pageTitle: $pageTitle
      pageUrl: $pageUrl
      chunkIndex: $chunkIndex
      content: $content
      embedding_embed: { model: "${EMBEDDING_MODEL}", text: $content }
    })
  }`;

// Nearest chunks to a query text (COSINE = compare direction on the meaning
// map, the standard choice for text embeddings).
const SEARCH_CHUNKS = `
  query SearchKbChunks($query: String!, $k: Int!) {
    kbChunks_embedding_similarity(
      compare_embed: { model: "${EMBEDDING_MODEL}", text: $query }
      method: COSINE
      limit: $k
    ) { id notionPageId pageTitle pageUrl chunkIndex content }
  }`;

const LIST_PAGE_IDS = `
  query ListKbPageIds($limit: Int!) {
    kbChunks(limit: $limit) { notionPageId }
  }`;

const GET_PAGES_BY_IDS = `
  query GetKbPagesByIds($ids: [String!]!, $limit: Int!) {
    kbChunks(where: { notionPageId: { in: $ids } }, limit: $limit) {
      notionPageId pageTitle pageUrl
    }
  }`;

// ── Chunking ────────────────────────────────────────────────────────────────

// Slice a page's plain text into chunks on paragraph boundaries. Paragraphs
// longer than a whole chunk are hard-split with overlap.
function chunkText(text: string): string[] {
  const clean = text.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  if (clean.length <= CHUNK_CHARS) return [clean];

  const chunks: string[] = [];
  let current = '';
  for (const raw of clean.split(/\n{2,}/)) {
    const para = raw.trim();
    if (!para) continue;
    if (para.length > CHUNK_CHARS) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      for (let i = 0; i < para.length; i += CHUNK_CHARS - OVERLAP_CHARS) {
        chunks.push(para.slice(i, i + CHUNK_CHARS));
      }
      continue;
    }
    if (current && current.length + para.length + 2 > CHUNK_CHARS) {
      chunks.push(current);
      // Start the next chunk with the tail of the previous one (the overlap).
      current = `${current.slice(-OVERLAP_CHARS)}\n\n${para}`;
    } else {
      current = current ? `${current}\n\n${para}` : para;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

// ── Operations ─────────────────────────────────────────────────────────────

// Replace one Notion page's chunks wholesale (idempotent, AD-8): delete the
// page's old rows, slice the fresh text, insert each chunk with its embedding.
// Returns how many chunks the page produced.
export async function upsertKbPage(page: KbPage & { content: string }): Promise<number> {
  const chunks = chunkText(page.content);
  await adminGraphql(DELETE_CHUNKS_BY_PAGE, { notionPageId: page.notionPageId });
  for (let i = 0; i < chunks.length; i++) {
    await adminGraphql(INSERT_CHUNK, {
      notionPageId: page.notionPageId,
      pageTitle: page.pageTitle,
      pageUrl: page.pageUrl,
      chunkIndex: i,
      content: chunks[i],
    });
  }
  return chunks.length;
}

export async function deleteKbPage(notionPageId: string): Promise<void> {
  await adminGraphql(DELETE_CHUNKS_BY_PAGE, { notionPageId });
}

// Remove chunks of pages that no longer exist in Notion. The sync's final step
// sends the full list of page ids it saw; anything else is a deleted/un-shared
// page whose chunks must not linger as ghost citations.
export async function pruneKbPages(keepPageIds: string[]): Promise<string[]> {
  const keep = new Set(keepPageIds);
  const { kbChunks } = await adminGraphql<{ kbChunks: { notionPageId: string }[] }>(
    LIST_PAGE_IDS,
    { limit: MAX_KB_ROWS },
  );
  const stale = [...new Set(kbChunks.map((c) => c.notionPageId))].filter((id) => !keep.has(id));
  for (const id of stale) {
    await deleteKbPage(id);
  }
  return stale;
}

// The RAG retrieval step: the k chunks nearest to the query text.
export async function searchKbChunks(queryText: string, k = 6): Promise<KbChunkHit[]> {
  const { kbChunks_embedding_similarity } = await adminGraphql<{
    kbChunks_embedding_similarity: KbChunkHit[];
  }>(SEARCH_CHUNKS, { query: queryText, k });
  return kbChunks_embedding_similarity;
}

// Resolve page ids to their canonical title/url (for validating citations the
// draft-writer claims — ids that aren't in our KB simply don't resolve).
export async function getKbPagesByIds(ids: string[]): Promise<KbPage[]> {
  if (!ids.length) return [];
  const { kbChunks } = await adminGraphql<{ kbChunks: KbPage[] }>(GET_PAGES_BY_IDS, {
    ids,
    limit: MAX_KB_ROWS,
  });
  const byId = new Map<string, KbPage>();
  for (const c of kbChunks) {
    if (!byId.has(c.notionPageId)) byId.set(c.notionPageId, c);
  }
  return [...byId.values()];
}
