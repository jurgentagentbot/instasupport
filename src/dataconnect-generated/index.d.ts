import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface AddReplyData {
  ticketReply_insert: TicketReply_Key;
}

export interface AddReplyVariables {
  ticketId: UUIDString;
  body: string;
  sentBy: string;
  gmailMessageId: string;
}

export interface AgentSignature_Key {
  id: UUIDString;
  __typename?: 'AgentSignature_Key';
}

export interface ArchiveTicketData {
  ticket_update?: Ticket_Key | null;
}

export interface ArchiveTicketVariables {
  id: UUIDString;
}

export interface ClaimTicketData {
  ticket_updateMany: number;
}

export interface ClaimTicketVariables {
  id: UUIDString;
}

export interface CompanySignature_Key {
  id: UUIDString;
  __typename?: 'CompanySignature_Key';
}

export interface CreateDraftData {
  draft_insert: Draft_Key;
}

export interface CreateDraftVariables {
  ticketId: UUIDString;
  body: string;
  model: string;
  citationsJson: string;
}

export interface CreateReplyAndResolveData {
  ticketReply_insert: TicketReply_Key;
  ticket_update?: Ticket_Key | null;
}

export interface CreateReplyAndResolveVariables {
  ticketId: UUIDString;
  body: string;
  sentBy: string;
  gmailMessageId: string;
  draftUsed: boolean;
  draftEdited: boolean;
}

export interface CreateTicketData {
  ticket_insert: Ticket_Key;
}

export interface CreateTicketVariables {
  gmailThreadId: string;
  gmailMessageId: string;
  senderEmail: string;
  senderName?: string | null;
  subject: string;
  bodyText: string;
  bodyHtml?: string | null;
  receivedAt: TimestampString;
  status: string;
  classification?: string | null;
  classificationConfidence?: number | null;
}

export interface DeleteChunksByPageData {
  kbChunk_deleteMany: number;
}

export interface DeleteChunksByPageVariables {
  notionPageId: string;
}

export interface Draft_Key {
  id: UUIDString;
  __typename?: 'Draft_Key';
}

export interface GetAgentSignatureData {
  agentSignatures: ({
    id: UUIDString;
    agentEmail: string;
    displayName: string;
    title?: string | null;
    phone?: string | null;
    contactEmail?: string | null;
    bookMeetingUrl?: string | null;
  } & AgentSignature_Key)[];
}

export interface GetAgentSignatureVariables {
  agentEmail: string;
}

export interface GetCompanySignatureData {
  companySignatures: ({
    id: UUIDString;
    greeting?: string | null;
    logoBase64?: string | null;
    logoMimeType?: string | null;
    logoWidth?: number | null;
    bannerBase64?: string | null;
    bannerMimeType?: string | null;
    bannerSize?: string | null;
    companyName?: string | null;
    website?: string | null;
    legalName?: string | null;
    detailsJson?: string | null;
    tagline?: string | null;
    disclaimer?: string | null;
  } & CompanySignature_Key)[];
}

export interface GetKbPagesByIdsData {
  kbChunks: ({
    notionPageId: string;
    pageTitle: string;
    pageUrl: string;
  })[];
}

export interface GetKbPagesByIdsVariables {
  ids: string[];
  limit: number;
}

export interface GetTicketByThreadIdData {
  tickets: ({
    id: UUIDString;
    bodyHtml?: string | null;
  } & Ticket_Key)[];
}

export interface GetTicketByThreadIdVariables {
  gmailThreadId: string;
}

export interface GetTicketData {
  ticket?: {
    id: UUIDString;
    gmailThreadId: string;
    gmailMessageId: string;
    senderEmail: string;
    senderName?: string | null;
    subject: string;
    bodyText: string;
    bodyHtml?: string | null;
    receivedAt: TimestampString;
    status: string;
    classification?: string | null;
    classificationConfidence?: number | null;
    classificationReasoning?: string | null;
    classificationSource?: string | null;
    claimedBy?: string | null;
    createdAt: TimestampString;
    replies: ({
      id: UUIDString;
      body: string;
      sentBy: string;
      sentAt: TimestampString;
      gmailMessageId: string;
      draftUsed: boolean;
      draftEdited: boolean;
    } & TicketReply_Key)[];
  } & Ticket_Key;
}

export interface GetTicketVariables {
  id: UUIDString;
}

export interface InsertAgentSignatureData {
  agentSignature_insert: AgentSignature_Key;
}

export interface InsertAgentSignatureVariables {
  agentEmail: string;
  displayName: string;
  title?: string | null;
  phone?: string | null;
  contactEmail?: string | null;
  bookMeetingUrl?: string | null;
}

export interface InsertCompanySignatureData {
  companySignature_insert: CompanySignature_Key;
}

export interface InsertCompanySignatureVariables {
  greeting?: string | null;
  logoBase64?: string | null;
  logoMimeType?: string | null;
  logoWidth?: number | null;
  bannerBase64?: string | null;
  bannerMimeType?: string | null;
  bannerSize?: string | null;
  companyName?: string | null;
  website?: string | null;
  legalName?: string | null;
  detailsJson?: string | null;
  tagline?: string | null;
  disclaimer?: string | null;
}

export interface InsertKbChunkData {
  kbChunk_insert: KbChunk_Key;
}

export interface InsertKbChunkVariables {
  notionPageId: string;
  pageTitle: string;
  pageUrl: string;
  chunkIndex: number;
  content: string;
}

export interface KbChunk_Key {
  id: UUIDString;
  __typename?: 'KbChunk_Key';
}

export interface ListKbPageIdsData {
  kbChunks: ({
    notionPageId: string;
  })[];
}

export interface ListKbPageIdsVariables {
  limit: number;
}

export interface ListTicketsData {
  tickets: ({
    id: UUIDString;
    gmailThreadId: string;
    gmailMessageId: string;
    senderEmail: string;
    senderName?: string | null;
    subject: string;
    bodyText: string;
    bodyHtml?: string | null;
    receivedAt: TimestampString;
    status: string;
    isRead: boolean;
    classification?: string | null;
    classificationConfidence?: number | null;
    classificationReasoning?: string | null;
    classificationSource?: string | null;
    claimedBy?: string | null;
    createdAt: TimestampString;
  } & Ticket_Key)[];
}

export interface SearchKbChunksData {
  kbChunks_embedding_similarity: ({
    id: UUIDString;
    notionPageId: string;
    pageTitle: string;
    pageUrl: string;
    chunkIndex: number;
    content: string;
  } & KbChunk_Key)[];
}

export interface SearchKbChunksVariables {
  query: string;
  k: number;
}

export interface SetDraftRequestedAtData {
  ticket_update?: Ticket_Key | null;
}

export interface SetDraftRequestedAtVariables {
  id: UUIDString;
  draftRequestedAt?: TimestampString | null;
}

export interface SetTicketReadData {
  ticket_update?: Ticket_Key | null;
}

export interface SetTicketReadVariables {
  id: UUIDString;
  isRead: boolean;
}

export interface SetTicketStatusData {
  ticket_update?: Ticket_Key | null;
}

export interface SetTicketStatusVariables {
  id: UUIDString;
  status: string;
}

export interface TicketReply_Key {
  id: UUIDString;
  __typename?: 'TicketReply_Key';
}

export interface Ticket_Key {
  id: UUIDString;
  __typename?: 'Ticket_Key';
}

export interface UpdateAgentSignatureData {
  agentSignature_update?: AgentSignature_Key | null;
}

export interface UpdateAgentSignatureVariables {
  id: UUIDString;
  displayName: string;
  title?: string | null;
  phone?: string | null;
  contactEmail?: string | null;
  bookMeetingUrl?: string | null;
}

export interface UpdateClassificationData {
  ticket_update?: Ticket_Key | null;
}

export interface UpdateClassificationVariables {
  id: UUIDString;
  classification: string;
  classificationConfidence: number;
  classificationReasoning?: string | null;
  classificationSource: string;
}

export interface UpdateCompanySignatureData {
  companySignature_update?: CompanySignature_Key | null;
}

export interface UpdateCompanySignatureVariables {
  id: UUIDString;
  greeting?: string | null;
  logoBase64?: string | null;
  logoMimeType?: string | null;
  logoWidth?: number | null;
  bannerBase64?: string | null;
  bannerMimeType?: string | null;
  bannerSize?: string | null;
  companyName?: string | null;
  website?: string | null;
  legalName?: string | null;
  detailsJson?: string | null;
  tagline?: string | null;
  disclaimer?: string | null;
}

interface ListTicketsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListTicketsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListTicketsData, undefined>;
  operationName: string;
}
export const listTicketsRef: ListTicketsRef;

export function listTickets(options?: ExecuteQueryOptions): QueryPromise<ListTicketsData, undefined>;
export function listTickets(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListTicketsData, undefined>;

interface GetTicketRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetTicketVariables): QueryRef<GetTicketData, GetTicketVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetTicketVariables): QueryRef<GetTicketData, GetTicketVariables>;
  operationName: string;
}
export const getTicketRef: GetTicketRef;

export function getTicket(vars: GetTicketVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketData, GetTicketVariables>;
export function getTicket(dc: DataConnect, vars: GetTicketVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketData, GetTicketVariables>;

interface GetTicketByThreadIdRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetTicketByThreadIdVariables): QueryRef<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetTicketByThreadIdVariables): QueryRef<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;
  operationName: string;
}
export const getTicketByThreadIdRef: GetTicketByThreadIdRef;

export function getTicketByThreadId(vars: GetTicketByThreadIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;
export function getTicketByThreadId(dc: DataConnect, vars: GetTicketByThreadIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;

interface SearchKbChunksRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: SearchKbChunksVariables): QueryRef<SearchKbChunksData, SearchKbChunksVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: SearchKbChunksVariables): QueryRef<SearchKbChunksData, SearchKbChunksVariables>;
  operationName: string;
}
export const searchKbChunksRef: SearchKbChunksRef;

export function searchKbChunks(vars: SearchKbChunksVariables, options?: ExecuteQueryOptions): QueryPromise<SearchKbChunksData, SearchKbChunksVariables>;
export function searchKbChunks(dc: DataConnect, vars: SearchKbChunksVariables, options?: ExecuteQueryOptions): QueryPromise<SearchKbChunksData, SearchKbChunksVariables>;

interface GetKbPagesByIdsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetKbPagesByIdsVariables): QueryRef<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetKbPagesByIdsVariables): QueryRef<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;
  operationName: string;
}
export const getKbPagesByIdsRef: GetKbPagesByIdsRef;

export function getKbPagesByIds(vars: GetKbPagesByIdsVariables, options?: ExecuteQueryOptions): QueryPromise<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;
export function getKbPagesByIds(dc: DataConnect, vars: GetKbPagesByIdsVariables, options?: ExecuteQueryOptions): QueryPromise<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;

interface ListKbPageIdsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListKbPageIdsVariables): QueryRef<ListKbPageIdsData, ListKbPageIdsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListKbPageIdsVariables): QueryRef<ListKbPageIdsData, ListKbPageIdsVariables>;
  operationName: string;
}
export const listKbPageIdsRef: ListKbPageIdsRef;

export function listKbPageIds(vars: ListKbPageIdsVariables, options?: ExecuteQueryOptions): QueryPromise<ListKbPageIdsData, ListKbPageIdsVariables>;
export function listKbPageIds(dc: DataConnect, vars: ListKbPageIdsVariables, options?: ExecuteQueryOptions): QueryPromise<ListKbPageIdsData, ListKbPageIdsVariables>;

interface GetAgentSignatureRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetAgentSignatureVariables): QueryRef<GetAgentSignatureData, GetAgentSignatureVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetAgentSignatureVariables): QueryRef<GetAgentSignatureData, GetAgentSignatureVariables>;
  operationName: string;
}
export const getAgentSignatureRef: GetAgentSignatureRef;

export function getAgentSignature(vars: GetAgentSignatureVariables, options?: ExecuteQueryOptions): QueryPromise<GetAgentSignatureData, GetAgentSignatureVariables>;
export function getAgentSignature(dc: DataConnect, vars: GetAgentSignatureVariables, options?: ExecuteQueryOptions): QueryPromise<GetAgentSignatureData, GetAgentSignatureVariables>;

interface GetCompanySignatureRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetCompanySignatureData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetCompanySignatureData, undefined>;
  operationName: string;
}
export const getCompanySignatureRef: GetCompanySignatureRef;

export function getCompanySignature(options?: ExecuteQueryOptions): QueryPromise<GetCompanySignatureData, undefined>;
export function getCompanySignature(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetCompanySignatureData, undefined>;

interface CreateTicketRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateTicketVariables): MutationRef<CreateTicketData, CreateTicketVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateTicketVariables): MutationRef<CreateTicketData, CreateTicketVariables>;
  operationName: string;
}
export const createTicketRef: CreateTicketRef;

export function createTicket(vars: CreateTicketVariables): MutationPromise<CreateTicketData, CreateTicketVariables>;
export function createTicket(dc: DataConnect, vars: CreateTicketVariables): MutationPromise<CreateTicketData, CreateTicketVariables>;

interface UpdateClassificationRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateClassificationVariables): MutationRef<UpdateClassificationData, UpdateClassificationVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateClassificationVariables): MutationRef<UpdateClassificationData, UpdateClassificationVariables>;
  operationName: string;
}
export const updateClassificationRef: UpdateClassificationRef;

export function updateClassification(vars: UpdateClassificationVariables): MutationPromise<UpdateClassificationData, UpdateClassificationVariables>;
export function updateClassification(dc: DataConnect, vars: UpdateClassificationVariables): MutationPromise<UpdateClassificationData, UpdateClassificationVariables>;

interface ClaimTicketRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ClaimTicketVariables): MutationRef<ClaimTicketData, ClaimTicketVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ClaimTicketVariables): MutationRef<ClaimTicketData, ClaimTicketVariables>;
  operationName: string;
}
export const claimTicketRef: ClaimTicketRef;

export function claimTicket(vars: ClaimTicketVariables): MutationPromise<ClaimTicketData, ClaimTicketVariables>;
export function claimTicket(dc: DataConnect, vars: ClaimTicketVariables): MutationPromise<ClaimTicketData, ClaimTicketVariables>;

interface CreateReplyAndResolveRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateReplyAndResolveVariables): MutationRef<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateReplyAndResolveVariables): MutationRef<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
  operationName: string;
}
export const createReplyAndResolveRef: CreateReplyAndResolveRef;

export function createReplyAndResolve(vars: CreateReplyAndResolveVariables): MutationPromise<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
export function createReplyAndResolve(dc: DataConnect, vars: CreateReplyAndResolveVariables): MutationPromise<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;

interface SetTicketReadRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: SetTicketReadVariables): MutationRef<SetTicketReadData, SetTicketReadVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: SetTicketReadVariables): MutationRef<SetTicketReadData, SetTicketReadVariables>;
  operationName: string;
}
export const setTicketReadRef: SetTicketReadRef;

export function setTicketRead(vars: SetTicketReadVariables): MutationPromise<SetTicketReadData, SetTicketReadVariables>;
export function setTicketRead(dc: DataConnect, vars: SetTicketReadVariables): MutationPromise<SetTicketReadData, SetTicketReadVariables>;

interface SetTicketStatusRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: SetTicketStatusVariables): MutationRef<SetTicketStatusData, SetTicketStatusVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: SetTicketStatusVariables): MutationRef<SetTicketStatusData, SetTicketStatusVariables>;
  operationName: string;
}
export const setTicketStatusRef: SetTicketStatusRef;

export function setTicketStatus(vars: SetTicketStatusVariables): MutationPromise<SetTicketStatusData, SetTicketStatusVariables>;
export function setTicketStatus(dc: DataConnect, vars: SetTicketStatusVariables): MutationPromise<SetTicketStatusData, SetTicketStatusVariables>;

interface AddReplyRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddReplyVariables): MutationRef<AddReplyData, AddReplyVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: AddReplyVariables): MutationRef<AddReplyData, AddReplyVariables>;
  operationName: string;
}
export const addReplyRef: AddReplyRef;

export function addReply(vars: AddReplyVariables): MutationPromise<AddReplyData, AddReplyVariables>;
export function addReply(dc: DataConnect, vars: AddReplyVariables): MutationPromise<AddReplyData, AddReplyVariables>;

interface ArchiveTicketRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ArchiveTicketVariables): MutationRef<ArchiveTicketData, ArchiveTicketVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ArchiveTicketVariables): MutationRef<ArchiveTicketData, ArchiveTicketVariables>;
  operationName: string;
}
export const archiveTicketRef: ArchiveTicketRef;

export function archiveTicket(vars: ArchiveTicketVariables): MutationPromise<ArchiveTicketData, ArchiveTicketVariables>;
export function archiveTicket(dc: DataConnect, vars: ArchiveTicketVariables): MutationPromise<ArchiveTicketData, ArchiveTicketVariables>;

interface DeleteChunksByPageRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteChunksByPageVariables): MutationRef<DeleteChunksByPageData, DeleteChunksByPageVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteChunksByPageVariables): MutationRef<DeleteChunksByPageData, DeleteChunksByPageVariables>;
  operationName: string;
}
export const deleteChunksByPageRef: DeleteChunksByPageRef;

export function deleteChunksByPage(vars: DeleteChunksByPageVariables): MutationPromise<DeleteChunksByPageData, DeleteChunksByPageVariables>;
export function deleteChunksByPage(dc: DataConnect, vars: DeleteChunksByPageVariables): MutationPromise<DeleteChunksByPageData, DeleteChunksByPageVariables>;

interface InsertKbChunkRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: InsertKbChunkVariables): MutationRef<InsertKbChunkData, InsertKbChunkVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: InsertKbChunkVariables): MutationRef<InsertKbChunkData, InsertKbChunkVariables>;
  operationName: string;
}
export const insertKbChunkRef: InsertKbChunkRef;

export function insertKbChunk(vars: InsertKbChunkVariables): MutationPromise<InsertKbChunkData, InsertKbChunkVariables>;
export function insertKbChunk(dc: DataConnect, vars: InsertKbChunkVariables): MutationPromise<InsertKbChunkData, InsertKbChunkVariables>;

interface CreateDraftRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateDraftVariables): MutationRef<CreateDraftData, CreateDraftVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateDraftVariables): MutationRef<CreateDraftData, CreateDraftVariables>;
  operationName: string;
}
export const createDraftRef: CreateDraftRef;

export function createDraft(vars: CreateDraftVariables): MutationPromise<CreateDraftData, CreateDraftVariables>;
export function createDraft(dc: DataConnect, vars: CreateDraftVariables): MutationPromise<CreateDraftData, CreateDraftVariables>;

interface SetDraftRequestedAtRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: SetDraftRequestedAtVariables): MutationRef<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: SetDraftRequestedAtVariables): MutationRef<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;
  operationName: string;
}
export const setDraftRequestedAtRef: SetDraftRequestedAtRef;

export function setDraftRequestedAt(vars: SetDraftRequestedAtVariables): MutationPromise<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;
export function setDraftRequestedAt(dc: DataConnect, vars: SetDraftRequestedAtVariables): MutationPromise<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;

interface InsertAgentSignatureRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: InsertAgentSignatureVariables): MutationRef<InsertAgentSignatureData, InsertAgentSignatureVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: InsertAgentSignatureVariables): MutationRef<InsertAgentSignatureData, InsertAgentSignatureVariables>;
  operationName: string;
}
export const insertAgentSignatureRef: InsertAgentSignatureRef;

export function insertAgentSignature(vars: InsertAgentSignatureVariables): MutationPromise<InsertAgentSignatureData, InsertAgentSignatureVariables>;
export function insertAgentSignature(dc: DataConnect, vars: InsertAgentSignatureVariables): MutationPromise<InsertAgentSignatureData, InsertAgentSignatureVariables>;

interface UpdateAgentSignatureRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateAgentSignatureVariables): MutationRef<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateAgentSignatureVariables): MutationRef<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;
  operationName: string;
}
export const updateAgentSignatureRef: UpdateAgentSignatureRef;

export function updateAgentSignature(vars: UpdateAgentSignatureVariables): MutationPromise<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;
export function updateAgentSignature(dc: DataConnect, vars: UpdateAgentSignatureVariables): MutationPromise<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;

interface InsertCompanySignatureRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: InsertCompanySignatureVariables): MutationRef<InsertCompanySignatureData, InsertCompanySignatureVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: InsertCompanySignatureVariables): MutationRef<InsertCompanySignatureData, InsertCompanySignatureVariables>;
  operationName: string;
}
export const insertCompanySignatureRef: InsertCompanySignatureRef;

export function insertCompanySignature(vars?: InsertCompanySignatureVariables): MutationPromise<InsertCompanySignatureData, InsertCompanySignatureVariables>;
export function insertCompanySignature(dc: DataConnect, vars?: InsertCompanySignatureVariables): MutationPromise<InsertCompanySignatureData, InsertCompanySignatureVariables>;

interface UpdateCompanySignatureRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateCompanySignatureVariables): MutationRef<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateCompanySignatureVariables): MutationRef<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
  operationName: string;
}
export const updateCompanySignatureRef: UpdateCompanySignatureRef;

export function updateCompanySignature(vars: UpdateCompanySignatureVariables): MutationPromise<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
export function updateCompanySignature(dc: DataConnect, vars: UpdateCompanySignatureVariables): MutationPromise<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;

