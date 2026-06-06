import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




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

export interface CreateDraftData {
  ticketDraft_insert: TicketDraft_Key;
}

export interface CreateDraftVariables {
  ticketId: UUIDString;
  draftBody: string;
  sourceNotionPages?: string | null;
  modelUsed: string;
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

export interface GetTicketByMessageIdData {
  tickets: ({
    id: UUIDString;
  } & Ticket_Key)[];
}

export interface GetTicketByMessageIdVariables {
  gmailMessageId: string;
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
    claimedBy?: string | null;
    createdAt: TimestampString;
    drafts: ({
      id: UUIDString;
      draftBody: string;
      sourceNotionPages?: string | null;
      modelUsed: string;
      generatedAt: TimestampString;
    } & TicketDraft_Key)[];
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

export interface KbChunk_Key {
  id: UUIDString;
  __typename?: 'KbChunk_Key';
}

export interface ListTicketsByQueueData {
  tickets: ({
    id: UUIDString;
    gmailThreadId: string;
    gmailMessageId: string;
    senderEmail: string;
    senderName?: string | null;
    subject: string;
    bodyText: string;
    receivedAt: TimestampString;
    status: string;
    classification?: string | null;
    classificationConfidence?: number | null;
    claimedBy?: string | null;
    createdAt: TimestampString;
  } & Ticket_Key)[];
}

export interface ListTicketsByQueueVariables {
  classification: string;
  statuses: string[];
}

export interface TicketDraft_Key {
  id: UUIDString;
  __typename?: 'TicketDraft_Key';
}

export interface TicketReply_Key {
  id: UUIDString;
  __typename?: 'TicketReply_Key';
}

export interface Ticket_Key {
  id: UUIDString;
  __typename?: 'Ticket_Key';
}

export interface UpdateClassificationData {
  ticket_update?: Ticket_Key | null;
}

export interface UpdateClassificationVariables {
  id: UUIDString;
  classification: string;
  classificationConfidence: number;
}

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

interface ListTicketsByQueueRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListTicketsByQueueVariables): QueryRef<ListTicketsByQueueData, ListTicketsByQueueVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListTicketsByQueueVariables): QueryRef<ListTicketsByQueueData, ListTicketsByQueueVariables>;
  operationName: string;
}
export const listTicketsByQueueRef: ListTicketsByQueueRef;

export function listTicketsByQueue(vars: ListTicketsByQueueVariables, options?: ExecuteQueryOptions): QueryPromise<ListTicketsByQueueData, ListTicketsByQueueVariables>;
export function listTicketsByQueue(dc: DataConnect, vars: ListTicketsByQueueVariables, options?: ExecuteQueryOptions): QueryPromise<ListTicketsByQueueData, ListTicketsByQueueVariables>;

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

interface GetTicketByMessageIdRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetTicketByMessageIdVariables): QueryRef<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetTicketByMessageIdVariables): QueryRef<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;
  operationName: string;
}
export const getTicketByMessageIdRef: GetTicketByMessageIdRef;

export function getTicketByMessageId(vars: GetTicketByMessageIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;
export function getTicketByMessageId(dc: DataConnect, vars: GetTicketByMessageIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;

