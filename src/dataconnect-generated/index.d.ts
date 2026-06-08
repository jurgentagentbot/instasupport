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

