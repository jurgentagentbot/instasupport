import { CreateTicketData, CreateTicketVariables, UpdateClassificationData, UpdateClassificationVariables, ClaimTicketData, ClaimTicketVariables, CreateDraftData, CreateDraftVariables, CreateReplyAndResolveData, CreateReplyAndResolveVariables, ArchiveTicketData, ArchiveTicketVariables, ListTicketsByQueueData, ListTicketsByQueueVariables, GetTicketData, GetTicketVariables, GetTicketByMessageIdData, GetTicketByMessageIdVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateTicket(options?: useDataConnectMutationOptions<CreateTicketData, FirebaseError, CreateTicketVariables>): UseDataConnectMutationResult<CreateTicketData, CreateTicketVariables>;
export function useCreateTicket(dc: DataConnect, options?: useDataConnectMutationOptions<CreateTicketData, FirebaseError, CreateTicketVariables>): UseDataConnectMutationResult<CreateTicketData, CreateTicketVariables>;

export function useUpdateClassification(options?: useDataConnectMutationOptions<UpdateClassificationData, FirebaseError, UpdateClassificationVariables>): UseDataConnectMutationResult<UpdateClassificationData, UpdateClassificationVariables>;
export function useUpdateClassification(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateClassificationData, FirebaseError, UpdateClassificationVariables>): UseDataConnectMutationResult<UpdateClassificationData, UpdateClassificationVariables>;

export function useClaimTicket(options?: useDataConnectMutationOptions<ClaimTicketData, FirebaseError, ClaimTicketVariables>): UseDataConnectMutationResult<ClaimTicketData, ClaimTicketVariables>;
export function useClaimTicket(dc: DataConnect, options?: useDataConnectMutationOptions<ClaimTicketData, FirebaseError, ClaimTicketVariables>): UseDataConnectMutationResult<ClaimTicketData, ClaimTicketVariables>;

export function useCreateDraft(options?: useDataConnectMutationOptions<CreateDraftData, FirebaseError, CreateDraftVariables>): UseDataConnectMutationResult<CreateDraftData, CreateDraftVariables>;
export function useCreateDraft(dc: DataConnect, options?: useDataConnectMutationOptions<CreateDraftData, FirebaseError, CreateDraftVariables>): UseDataConnectMutationResult<CreateDraftData, CreateDraftVariables>;

export function useCreateReplyAndResolve(options?: useDataConnectMutationOptions<CreateReplyAndResolveData, FirebaseError, CreateReplyAndResolveVariables>): UseDataConnectMutationResult<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
export function useCreateReplyAndResolve(dc: DataConnect, options?: useDataConnectMutationOptions<CreateReplyAndResolveData, FirebaseError, CreateReplyAndResolveVariables>): UseDataConnectMutationResult<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;

export function useArchiveTicket(options?: useDataConnectMutationOptions<ArchiveTicketData, FirebaseError, ArchiveTicketVariables>): UseDataConnectMutationResult<ArchiveTicketData, ArchiveTicketVariables>;
export function useArchiveTicket(dc: DataConnect, options?: useDataConnectMutationOptions<ArchiveTicketData, FirebaseError, ArchiveTicketVariables>): UseDataConnectMutationResult<ArchiveTicketData, ArchiveTicketVariables>;

export function useListTicketsByQueue(vars: ListTicketsByQueueVariables, options?: useDataConnectQueryOptions<ListTicketsByQueueData>): UseDataConnectQueryResult<ListTicketsByQueueData, ListTicketsByQueueVariables>;
export function useListTicketsByQueue(dc: DataConnect, vars: ListTicketsByQueueVariables, options?: useDataConnectQueryOptions<ListTicketsByQueueData>): UseDataConnectQueryResult<ListTicketsByQueueData, ListTicketsByQueueVariables>;

export function useGetTicket(vars: GetTicketVariables, options?: useDataConnectQueryOptions<GetTicketData>): UseDataConnectQueryResult<GetTicketData, GetTicketVariables>;
export function useGetTicket(dc: DataConnect, vars: GetTicketVariables, options?: useDataConnectQueryOptions<GetTicketData>): UseDataConnectQueryResult<GetTicketData, GetTicketVariables>;

export function useGetTicketByMessageId(vars: GetTicketByMessageIdVariables, options?: useDataConnectQueryOptions<GetTicketByMessageIdData>): UseDataConnectQueryResult<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;
export function useGetTicketByMessageId(dc: DataConnect, vars: GetTicketByMessageIdVariables, options?: useDataConnectQueryOptions<GetTicketByMessageIdData>): UseDataConnectQueryResult<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;
