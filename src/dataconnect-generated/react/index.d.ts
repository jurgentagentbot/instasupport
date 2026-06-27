import { ListTicketsData, GetTicketData, GetTicketVariables, GetTicketByThreadIdData, GetTicketByThreadIdVariables, SearchKbChunksData, SearchKbChunksVariables, GetKbPagesByIdsData, GetKbPagesByIdsVariables, ListKbPageIdsData, ListKbPageIdsVariables, GetAgentSignatureData, GetAgentSignatureVariables, GetCompanySignatureData, CreateTicketData, CreateTicketVariables, UpdateClassificationData, UpdateClassificationVariables, ClaimTicketData, ClaimTicketVariables, CreateReplyAndResolveData, CreateReplyAndResolveVariables, SetTicketReadData, SetTicketReadVariables, SetTicketStatusData, SetTicketStatusVariables, AddReplyData, AddReplyVariables, ArchiveTicketData, ArchiveTicketVariables, DeleteChunksByPageData, DeleteChunksByPageVariables, InsertKbChunkData, InsertKbChunkVariables, CreateDraftData, CreateDraftVariables, SetDraftRequestedAtData, SetDraftRequestedAtVariables, InsertAgentSignatureData, InsertAgentSignatureVariables, UpdateAgentSignatureData, UpdateAgentSignatureVariables, InsertCompanySignatureData, InsertCompanySignatureVariables, UpdateCompanySignatureData, UpdateCompanySignatureVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useListTickets(options?: useDataConnectQueryOptions<ListTicketsData>): UseDataConnectQueryResult<ListTicketsData, undefined>;
export function useListTickets(dc: DataConnect, options?: useDataConnectQueryOptions<ListTicketsData>): UseDataConnectQueryResult<ListTicketsData, undefined>;

export function useGetTicket(vars: GetTicketVariables, options?: useDataConnectQueryOptions<GetTicketData>): UseDataConnectQueryResult<GetTicketData, GetTicketVariables>;
export function useGetTicket(dc: DataConnect, vars: GetTicketVariables, options?: useDataConnectQueryOptions<GetTicketData>): UseDataConnectQueryResult<GetTicketData, GetTicketVariables>;

export function useGetTicketByThreadId(vars: GetTicketByThreadIdVariables, options?: useDataConnectQueryOptions<GetTicketByThreadIdData>): UseDataConnectQueryResult<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;
export function useGetTicketByThreadId(dc: DataConnect, vars: GetTicketByThreadIdVariables, options?: useDataConnectQueryOptions<GetTicketByThreadIdData>): UseDataConnectQueryResult<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;

export function useSearchKbChunks(vars: SearchKbChunksVariables, options?: useDataConnectQueryOptions<SearchKbChunksData>): UseDataConnectQueryResult<SearchKbChunksData, SearchKbChunksVariables>;
export function useSearchKbChunks(dc: DataConnect, vars: SearchKbChunksVariables, options?: useDataConnectQueryOptions<SearchKbChunksData>): UseDataConnectQueryResult<SearchKbChunksData, SearchKbChunksVariables>;

export function useGetKbPagesByIds(vars: GetKbPagesByIdsVariables, options?: useDataConnectQueryOptions<GetKbPagesByIdsData>): UseDataConnectQueryResult<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;
export function useGetKbPagesByIds(dc: DataConnect, vars: GetKbPagesByIdsVariables, options?: useDataConnectQueryOptions<GetKbPagesByIdsData>): UseDataConnectQueryResult<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;

export function useListKbPageIds(vars: ListKbPageIdsVariables, options?: useDataConnectQueryOptions<ListKbPageIdsData>): UseDataConnectQueryResult<ListKbPageIdsData, ListKbPageIdsVariables>;
export function useListKbPageIds(dc: DataConnect, vars: ListKbPageIdsVariables, options?: useDataConnectQueryOptions<ListKbPageIdsData>): UseDataConnectQueryResult<ListKbPageIdsData, ListKbPageIdsVariables>;

export function useGetAgentSignature(vars: GetAgentSignatureVariables, options?: useDataConnectQueryOptions<GetAgentSignatureData>): UseDataConnectQueryResult<GetAgentSignatureData, GetAgentSignatureVariables>;
export function useGetAgentSignature(dc: DataConnect, vars: GetAgentSignatureVariables, options?: useDataConnectQueryOptions<GetAgentSignatureData>): UseDataConnectQueryResult<GetAgentSignatureData, GetAgentSignatureVariables>;

export function useGetCompanySignature(options?: useDataConnectQueryOptions<GetCompanySignatureData>): UseDataConnectQueryResult<GetCompanySignatureData, undefined>;
export function useGetCompanySignature(dc: DataConnect, options?: useDataConnectQueryOptions<GetCompanySignatureData>): UseDataConnectQueryResult<GetCompanySignatureData, undefined>;

export function useCreateTicket(options?: useDataConnectMutationOptions<CreateTicketData, FirebaseError, CreateTicketVariables>): UseDataConnectMutationResult<CreateTicketData, CreateTicketVariables>;
export function useCreateTicket(dc: DataConnect, options?: useDataConnectMutationOptions<CreateTicketData, FirebaseError, CreateTicketVariables>): UseDataConnectMutationResult<CreateTicketData, CreateTicketVariables>;

export function useUpdateClassification(options?: useDataConnectMutationOptions<UpdateClassificationData, FirebaseError, UpdateClassificationVariables>): UseDataConnectMutationResult<UpdateClassificationData, UpdateClassificationVariables>;
export function useUpdateClassification(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateClassificationData, FirebaseError, UpdateClassificationVariables>): UseDataConnectMutationResult<UpdateClassificationData, UpdateClassificationVariables>;

export function useClaimTicket(options?: useDataConnectMutationOptions<ClaimTicketData, FirebaseError, ClaimTicketVariables>): UseDataConnectMutationResult<ClaimTicketData, ClaimTicketVariables>;
export function useClaimTicket(dc: DataConnect, options?: useDataConnectMutationOptions<ClaimTicketData, FirebaseError, ClaimTicketVariables>): UseDataConnectMutationResult<ClaimTicketData, ClaimTicketVariables>;

export function useCreateReplyAndResolve(options?: useDataConnectMutationOptions<CreateReplyAndResolveData, FirebaseError, CreateReplyAndResolveVariables>): UseDataConnectMutationResult<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
export function useCreateReplyAndResolve(dc: DataConnect, options?: useDataConnectMutationOptions<CreateReplyAndResolveData, FirebaseError, CreateReplyAndResolveVariables>): UseDataConnectMutationResult<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;

export function useSetTicketRead(options?: useDataConnectMutationOptions<SetTicketReadData, FirebaseError, SetTicketReadVariables>): UseDataConnectMutationResult<SetTicketReadData, SetTicketReadVariables>;
export function useSetTicketRead(dc: DataConnect, options?: useDataConnectMutationOptions<SetTicketReadData, FirebaseError, SetTicketReadVariables>): UseDataConnectMutationResult<SetTicketReadData, SetTicketReadVariables>;

export function useSetTicketStatus(options?: useDataConnectMutationOptions<SetTicketStatusData, FirebaseError, SetTicketStatusVariables>): UseDataConnectMutationResult<SetTicketStatusData, SetTicketStatusVariables>;
export function useSetTicketStatus(dc: DataConnect, options?: useDataConnectMutationOptions<SetTicketStatusData, FirebaseError, SetTicketStatusVariables>): UseDataConnectMutationResult<SetTicketStatusData, SetTicketStatusVariables>;

export function useAddReply(options?: useDataConnectMutationOptions<AddReplyData, FirebaseError, AddReplyVariables>): UseDataConnectMutationResult<AddReplyData, AddReplyVariables>;
export function useAddReply(dc: DataConnect, options?: useDataConnectMutationOptions<AddReplyData, FirebaseError, AddReplyVariables>): UseDataConnectMutationResult<AddReplyData, AddReplyVariables>;

export function useArchiveTicket(options?: useDataConnectMutationOptions<ArchiveTicketData, FirebaseError, ArchiveTicketVariables>): UseDataConnectMutationResult<ArchiveTicketData, ArchiveTicketVariables>;
export function useArchiveTicket(dc: DataConnect, options?: useDataConnectMutationOptions<ArchiveTicketData, FirebaseError, ArchiveTicketVariables>): UseDataConnectMutationResult<ArchiveTicketData, ArchiveTicketVariables>;

export function useDeleteChunksByPage(options?: useDataConnectMutationOptions<DeleteChunksByPageData, FirebaseError, DeleteChunksByPageVariables>): UseDataConnectMutationResult<DeleteChunksByPageData, DeleteChunksByPageVariables>;
export function useDeleteChunksByPage(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteChunksByPageData, FirebaseError, DeleteChunksByPageVariables>): UseDataConnectMutationResult<DeleteChunksByPageData, DeleteChunksByPageVariables>;

export function useInsertKbChunk(options?: useDataConnectMutationOptions<InsertKbChunkData, FirebaseError, InsertKbChunkVariables>): UseDataConnectMutationResult<InsertKbChunkData, InsertKbChunkVariables>;
export function useInsertKbChunk(dc: DataConnect, options?: useDataConnectMutationOptions<InsertKbChunkData, FirebaseError, InsertKbChunkVariables>): UseDataConnectMutationResult<InsertKbChunkData, InsertKbChunkVariables>;

export function useCreateDraft(options?: useDataConnectMutationOptions<CreateDraftData, FirebaseError, CreateDraftVariables>): UseDataConnectMutationResult<CreateDraftData, CreateDraftVariables>;
export function useCreateDraft(dc: DataConnect, options?: useDataConnectMutationOptions<CreateDraftData, FirebaseError, CreateDraftVariables>): UseDataConnectMutationResult<CreateDraftData, CreateDraftVariables>;

export function useSetDraftRequestedAt(options?: useDataConnectMutationOptions<SetDraftRequestedAtData, FirebaseError, SetDraftRequestedAtVariables>): UseDataConnectMutationResult<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;
export function useSetDraftRequestedAt(dc: DataConnect, options?: useDataConnectMutationOptions<SetDraftRequestedAtData, FirebaseError, SetDraftRequestedAtVariables>): UseDataConnectMutationResult<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;

export function useInsertAgentSignature(options?: useDataConnectMutationOptions<InsertAgentSignatureData, FirebaseError, InsertAgentSignatureVariables>): UseDataConnectMutationResult<InsertAgentSignatureData, InsertAgentSignatureVariables>;
export function useInsertAgentSignature(dc: DataConnect, options?: useDataConnectMutationOptions<InsertAgentSignatureData, FirebaseError, InsertAgentSignatureVariables>): UseDataConnectMutationResult<InsertAgentSignatureData, InsertAgentSignatureVariables>;

export function useUpdateAgentSignature(options?: useDataConnectMutationOptions<UpdateAgentSignatureData, FirebaseError, UpdateAgentSignatureVariables>): UseDataConnectMutationResult<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;
export function useUpdateAgentSignature(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateAgentSignatureData, FirebaseError, UpdateAgentSignatureVariables>): UseDataConnectMutationResult<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;

export function useInsertCompanySignature(options?: useDataConnectMutationOptions<InsertCompanySignatureData, FirebaseError, InsertCompanySignatureVariables | void>): UseDataConnectMutationResult<InsertCompanySignatureData, InsertCompanySignatureVariables>;
export function useInsertCompanySignature(dc: DataConnect, options?: useDataConnectMutationOptions<InsertCompanySignatureData, FirebaseError, InsertCompanySignatureVariables | void>): UseDataConnectMutationResult<InsertCompanySignatureData, InsertCompanySignatureVariables>;

export function useUpdateCompanySignature(options?: useDataConnectMutationOptions<UpdateCompanySignatureData, FirebaseError, UpdateCompanySignatureVariables>): UseDataConnectMutationResult<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
export function useUpdateCompanySignature(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateCompanySignatureData, FirebaseError, UpdateCompanySignatureVariables>): UseDataConnectMutationResult<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
