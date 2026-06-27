# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `default`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `React README`, you can find it at [`dataconnect-generated/react/README.md`](./react/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListTickets*](#listtickets)
  - [*GetTicket*](#getticket)
  - [*GetTicketByThreadId*](#getticketbythreadid)
  - [*SearchKbChunks*](#searchkbchunks)
  - [*GetKbPagesByIds*](#getkbpagesbyids)
  - [*ListKbPageIds*](#listkbpageids)
  - [*GetAgentSignature*](#getagentsignature)
  - [*GetCompanySignature*](#getcompanysignature)
- [**Mutations**](#mutations)
  - [*CreateTicket*](#createticket)
  - [*UpdateClassification*](#updateclassification)
  - [*ClaimTicket*](#claimticket)
  - [*CreateReplyAndResolve*](#createreplyandresolve)
  - [*SetTicketRead*](#setticketread)
  - [*SetTicketStatus*](#setticketstatus)
  - [*AddReply*](#addreply)
  - [*ArchiveTicket*](#archiveticket)
  - [*DeleteChunksByPage*](#deletechunksbypage)
  - [*InsertKbChunk*](#insertkbchunk)
  - [*CreateDraft*](#createdraft)
  - [*SetDraftRequestedAt*](#setdraftrequestedat)
  - [*InsertAgentSignature*](#insertagentsignature)
  - [*UpdateAgentSignature*](#updateagentsignature)
  - [*InsertCompanySignature*](#insertcompanysignature)
  - [*UpdateCompanySignature*](#updatecompanysignature)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `default`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `default` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListTickets
You can execute the `ListTickets` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listTickets(options?: ExecuteQueryOptions): QueryPromise<ListTicketsData, undefined>;

interface ListTicketsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListTicketsData, undefined>;
}
export const listTicketsRef: ListTicketsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listTickets(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListTicketsData, undefined>;

interface ListTicketsRef {
  ...
  (dc: DataConnect): QueryRef<ListTicketsData, undefined>;
}
export const listTicketsRef: ListTicketsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listTicketsRef:
```typescript
const name = listTicketsRef.operationName;
console.log(name);
```

### Variables
The `ListTickets` query has no variables.
### Return Type
Recall that executing the `ListTickets` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListTicketsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListTickets`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listTickets } from '@dataconnect/generated';


// Call the `listTickets()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listTickets();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listTickets(dataConnect);

console.log(data.tickets);

// Or, you can use the `Promise` API.
listTickets().then((response) => {
  const data = response.data;
  console.log(data.tickets);
});
```

### Using `ListTickets`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listTicketsRef } from '@dataconnect/generated';


// Call the `listTicketsRef()` function to get a reference to the query.
const ref = listTicketsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listTicketsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.tickets);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.tickets);
});
```

## GetTicket
You can execute the `GetTicket` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getTicket(vars: GetTicketVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketData, GetTicketVariables>;

interface GetTicketRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetTicketVariables): QueryRef<GetTicketData, GetTicketVariables>;
}
export const getTicketRef: GetTicketRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getTicket(dc: DataConnect, vars: GetTicketVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketData, GetTicketVariables>;

interface GetTicketRef {
  ...
  (dc: DataConnect, vars: GetTicketVariables): QueryRef<GetTicketData, GetTicketVariables>;
}
export const getTicketRef: GetTicketRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getTicketRef:
```typescript
const name = getTicketRef.operationName;
console.log(name);
```

### Variables
The `GetTicket` query requires an argument of type `GetTicketVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetTicketVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `GetTicket` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetTicketData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetTicket`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getTicket, GetTicketVariables } from '@dataconnect/generated';

// The `GetTicket` query requires an argument of type `GetTicketVariables`:
const getTicketVars: GetTicketVariables = {
  id: ..., 
};

// Call the `getTicket()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getTicket(getTicketVars);
// Variables can be defined inline as well.
const { data } = await getTicket({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getTicket(dataConnect, getTicketVars);

console.log(data.ticket);

// Or, you can use the `Promise` API.
getTicket(getTicketVars).then((response) => {
  const data = response.data;
  console.log(data.ticket);
});
```

### Using `GetTicket`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getTicketRef, GetTicketVariables } from '@dataconnect/generated';

// The `GetTicket` query requires an argument of type `GetTicketVariables`:
const getTicketVars: GetTicketVariables = {
  id: ..., 
};

// Call the `getTicketRef()` function to get a reference to the query.
const ref = getTicketRef(getTicketVars);
// Variables can be defined inline as well.
const ref = getTicketRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getTicketRef(dataConnect, getTicketVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.ticket);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.ticket);
});
```

## GetTicketByThreadId
You can execute the `GetTicketByThreadId` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getTicketByThreadId(vars: GetTicketByThreadIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;

interface GetTicketByThreadIdRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetTicketByThreadIdVariables): QueryRef<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;
}
export const getTicketByThreadIdRef: GetTicketByThreadIdRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getTicketByThreadId(dc: DataConnect, vars: GetTicketByThreadIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;

interface GetTicketByThreadIdRef {
  ...
  (dc: DataConnect, vars: GetTicketByThreadIdVariables): QueryRef<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;
}
export const getTicketByThreadIdRef: GetTicketByThreadIdRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getTicketByThreadIdRef:
```typescript
const name = getTicketByThreadIdRef.operationName;
console.log(name);
```

### Variables
The `GetTicketByThreadId` query requires an argument of type `GetTicketByThreadIdVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetTicketByThreadIdVariables {
  gmailThreadId: string;
}
```
### Return Type
Recall that executing the `GetTicketByThreadId` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetTicketByThreadIdData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetTicketByThreadIdData {
  tickets: ({
    id: UUIDString;
    bodyHtml?: string | null;
  } & Ticket_Key)[];
}
```
### Using `GetTicketByThreadId`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getTicketByThreadId, GetTicketByThreadIdVariables } from '@dataconnect/generated';

// The `GetTicketByThreadId` query requires an argument of type `GetTicketByThreadIdVariables`:
const getTicketByThreadIdVars: GetTicketByThreadIdVariables = {
  gmailThreadId: ..., 
};

// Call the `getTicketByThreadId()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getTicketByThreadId(getTicketByThreadIdVars);
// Variables can be defined inline as well.
const { data } = await getTicketByThreadId({ gmailThreadId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getTicketByThreadId(dataConnect, getTicketByThreadIdVars);

console.log(data.tickets);

// Or, you can use the `Promise` API.
getTicketByThreadId(getTicketByThreadIdVars).then((response) => {
  const data = response.data;
  console.log(data.tickets);
});
```

### Using `GetTicketByThreadId`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getTicketByThreadIdRef, GetTicketByThreadIdVariables } from '@dataconnect/generated';

// The `GetTicketByThreadId` query requires an argument of type `GetTicketByThreadIdVariables`:
const getTicketByThreadIdVars: GetTicketByThreadIdVariables = {
  gmailThreadId: ..., 
};

// Call the `getTicketByThreadIdRef()` function to get a reference to the query.
const ref = getTicketByThreadIdRef(getTicketByThreadIdVars);
// Variables can be defined inline as well.
const ref = getTicketByThreadIdRef({ gmailThreadId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getTicketByThreadIdRef(dataConnect, getTicketByThreadIdVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.tickets);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.tickets);
});
```

## SearchKbChunks
You can execute the `SearchKbChunks` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
searchKbChunks(vars: SearchKbChunksVariables, options?: ExecuteQueryOptions): QueryPromise<SearchKbChunksData, SearchKbChunksVariables>;

interface SearchKbChunksRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: SearchKbChunksVariables): QueryRef<SearchKbChunksData, SearchKbChunksVariables>;
}
export const searchKbChunksRef: SearchKbChunksRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
searchKbChunks(dc: DataConnect, vars: SearchKbChunksVariables, options?: ExecuteQueryOptions): QueryPromise<SearchKbChunksData, SearchKbChunksVariables>;

interface SearchKbChunksRef {
  ...
  (dc: DataConnect, vars: SearchKbChunksVariables): QueryRef<SearchKbChunksData, SearchKbChunksVariables>;
}
export const searchKbChunksRef: SearchKbChunksRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the searchKbChunksRef:
```typescript
const name = searchKbChunksRef.operationName;
console.log(name);
```

### Variables
The `SearchKbChunks` query requires an argument of type `SearchKbChunksVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface SearchKbChunksVariables {
  query: string;
  k: number;
}
```
### Return Type
Recall that executing the `SearchKbChunks` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SearchKbChunksData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `SearchKbChunks`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, searchKbChunks, SearchKbChunksVariables } from '@dataconnect/generated';

// The `SearchKbChunks` query requires an argument of type `SearchKbChunksVariables`:
const searchKbChunksVars: SearchKbChunksVariables = {
  query: ..., 
  k: ..., 
};

// Call the `searchKbChunks()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await searchKbChunks(searchKbChunksVars);
// Variables can be defined inline as well.
const { data } = await searchKbChunks({ query: ..., k: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await searchKbChunks(dataConnect, searchKbChunksVars);

console.log(data.kbChunks_embedding_similarity);

// Or, you can use the `Promise` API.
searchKbChunks(searchKbChunksVars).then((response) => {
  const data = response.data;
  console.log(data.kbChunks_embedding_similarity);
});
```

### Using `SearchKbChunks`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, searchKbChunksRef, SearchKbChunksVariables } from '@dataconnect/generated';

// The `SearchKbChunks` query requires an argument of type `SearchKbChunksVariables`:
const searchKbChunksVars: SearchKbChunksVariables = {
  query: ..., 
  k: ..., 
};

// Call the `searchKbChunksRef()` function to get a reference to the query.
const ref = searchKbChunksRef(searchKbChunksVars);
// Variables can be defined inline as well.
const ref = searchKbChunksRef({ query: ..., k: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = searchKbChunksRef(dataConnect, searchKbChunksVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.kbChunks_embedding_similarity);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.kbChunks_embedding_similarity);
});
```

## GetKbPagesByIds
You can execute the `GetKbPagesByIds` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getKbPagesByIds(vars: GetKbPagesByIdsVariables, options?: ExecuteQueryOptions): QueryPromise<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;

interface GetKbPagesByIdsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetKbPagesByIdsVariables): QueryRef<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;
}
export const getKbPagesByIdsRef: GetKbPagesByIdsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getKbPagesByIds(dc: DataConnect, vars: GetKbPagesByIdsVariables, options?: ExecuteQueryOptions): QueryPromise<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;

interface GetKbPagesByIdsRef {
  ...
  (dc: DataConnect, vars: GetKbPagesByIdsVariables): QueryRef<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;
}
export const getKbPagesByIdsRef: GetKbPagesByIdsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getKbPagesByIdsRef:
```typescript
const name = getKbPagesByIdsRef.operationName;
console.log(name);
```

### Variables
The `GetKbPagesByIds` query requires an argument of type `GetKbPagesByIdsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetKbPagesByIdsVariables {
  ids: string[];
  limit: number;
}
```
### Return Type
Recall that executing the `GetKbPagesByIds` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetKbPagesByIdsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetKbPagesByIdsData {
  kbChunks: ({
    notionPageId: string;
    pageTitle: string;
    pageUrl: string;
  })[];
}
```
### Using `GetKbPagesByIds`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getKbPagesByIds, GetKbPagesByIdsVariables } from '@dataconnect/generated';

// The `GetKbPagesByIds` query requires an argument of type `GetKbPagesByIdsVariables`:
const getKbPagesByIdsVars: GetKbPagesByIdsVariables = {
  ids: ..., 
  limit: ..., 
};

// Call the `getKbPagesByIds()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getKbPagesByIds(getKbPagesByIdsVars);
// Variables can be defined inline as well.
const { data } = await getKbPagesByIds({ ids: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getKbPagesByIds(dataConnect, getKbPagesByIdsVars);

console.log(data.kbChunks);

// Or, you can use the `Promise` API.
getKbPagesByIds(getKbPagesByIdsVars).then((response) => {
  const data = response.data;
  console.log(data.kbChunks);
});
```

### Using `GetKbPagesByIds`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getKbPagesByIdsRef, GetKbPagesByIdsVariables } from '@dataconnect/generated';

// The `GetKbPagesByIds` query requires an argument of type `GetKbPagesByIdsVariables`:
const getKbPagesByIdsVars: GetKbPagesByIdsVariables = {
  ids: ..., 
  limit: ..., 
};

// Call the `getKbPagesByIdsRef()` function to get a reference to the query.
const ref = getKbPagesByIdsRef(getKbPagesByIdsVars);
// Variables can be defined inline as well.
const ref = getKbPagesByIdsRef({ ids: ..., limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getKbPagesByIdsRef(dataConnect, getKbPagesByIdsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.kbChunks);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.kbChunks);
});
```

## ListKbPageIds
You can execute the `ListKbPageIds` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listKbPageIds(vars: ListKbPageIdsVariables, options?: ExecuteQueryOptions): QueryPromise<ListKbPageIdsData, ListKbPageIdsVariables>;

interface ListKbPageIdsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListKbPageIdsVariables): QueryRef<ListKbPageIdsData, ListKbPageIdsVariables>;
}
export const listKbPageIdsRef: ListKbPageIdsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listKbPageIds(dc: DataConnect, vars: ListKbPageIdsVariables, options?: ExecuteQueryOptions): QueryPromise<ListKbPageIdsData, ListKbPageIdsVariables>;

interface ListKbPageIdsRef {
  ...
  (dc: DataConnect, vars: ListKbPageIdsVariables): QueryRef<ListKbPageIdsData, ListKbPageIdsVariables>;
}
export const listKbPageIdsRef: ListKbPageIdsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listKbPageIdsRef:
```typescript
const name = listKbPageIdsRef.operationName;
console.log(name);
```

### Variables
The `ListKbPageIds` query requires an argument of type `ListKbPageIdsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListKbPageIdsVariables {
  limit: number;
}
```
### Return Type
Recall that executing the `ListKbPageIds` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListKbPageIdsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListKbPageIdsData {
  kbChunks: ({
    notionPageId: string;
  })[];
}
```
### Using `ListKbPageIds`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listKbPageIds, ListKbPageIdsVariables } from '@dataconnect/generated';

// The `ListKbPageIds` query requires an argument of type `ListKbPageIdsVariables`:
const listKbPageIdsVars: ListKbPageIdsVariables = {
  limit: ..., 
};

// Call the `listKbPageIds()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listKbPageIds(listKbPageIdsVars);
// Variables can be defined inline as well.
const { data } = await listKbPageIds({ limit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listKbPageIds(dataConnect, listKbPageIdsVars);

console.log(data.kbChunks);

// Or, you can use the `Promise` API.
listKbPageIds(listKbPageIdsVars).then((response) => {
  const data = response.data;
  console.log(data.kbChunks);
});
```

### Using `ListKbPageIds`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listKbPageIdsRef, ListKbPageIdsVariables } from '@dataconnect/generated';

// The `ListKbPageIds` query requires an argument of type `ListKbPageIdsVariables`:
const listKbPageIdsVars: ListKbPageIdsVariables = {
  limit: ..., 
};

// Call the `listKbPageIdsRef()` function to get a reference to the query.
const ref = listKbPageIdsRef(listKbPageIdsVars);
// Variables can be defined inline as well.
const ref = listKbPageIdsRef({ limit: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listKbPageIdsRef(dataConnect, listKbPageIdsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.kbChunks);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.kbChunks);
});
```

## GetAgentSignature
You can execute the `GetAgentSignature` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getAgentSignature(vars: GetAgentSignatureVariables, options?: ExecuteQueryOptions): QueryPromise<GetAgentSignatureData, GetAgentSignatureVariables>;

interface GetAgentSignatureRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetAgentSignatureVariables): QueryRef<GetAgentSignatureData, GetAgentSignatureVariables>;
}
export const getAgentSignatureRef: GetAgentSignatureRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getAgentSignature(dc: DataConnect, vars: GetAgentSignatureVariables, options?: ExecuteQueryOptions): QueryPromise<GetAgentSignatureData, GetAgentSignatureVariables>;

interface GetAgentSignatureRef {
  ...
  (dc: DataConnect, vars: GetAgentSignatureVariables): QueryRef<GetAgentSignatureData, GetAgentSignatureVariables>;
}
export const getAgentSignatureRef: GetAgentSignatureRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getAgentSignatureRef:
```typescript
const name = getAgentSignatureRef.operationName;
console.log(name);
```

### Variables
The `GetAgentSignature` query requires an argument of type `GetAgentSignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetAgentSignatureVariables {
  agentEmail: string;
}
```
### Return Type
Recall that executing the `GetAgentSignature` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetAgentSignatureData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetAgentSignature`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getAgentSignature, GetAgentSignatureVariables } from '@dataconnect/generated';

// The `GetAgentSignature` query requires an argument of type `GetAgentSignatureVariables`:
const getAgentSignatureVars: GetAgentSignatureVariables = {
  agentEmail: ..., 
};

// Call the `getAgentSignature()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getAgentSignature(getAgentSignatureVars);
// Variables can be defined inline as well.
const { data } = await getAgentSignature({ agentEmail: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getAgentSignature(dataConnect, getAgentSignatureVars);

console.log(data.agentSignatures);

// Or, you can use the `Promise` API.
getAgentSignature(getAgentSignatureVars).then((response) => {
  const data = response.data;
  console.log(data.agentSignatures);
});
```

### Using `GetAgentSignature`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getAgentSignatureRef, GetAgentSignatureVariables } from '@dataconnect/generated';

// The `GetAgentSignature` query requires an argument of type `GetAgentSignatureVariables`:
const getAgentSignatureVars: GetAgentSignatureVariables = {
  agentEmail: ..., 
};

// Call the `getAgentSignatureRef()` function to get a reference to the query.
const ref = getAgentSignatureRef(getAgentSignatureVars);
// Variables can be defined inline as well.
const ref = getAgentSignatureRef({ agentEmail: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getAgentSignatureRef(dataConnect, getAgentSignatureVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.agentSignatures);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.agentSignatures);
});
```

## GetCompanySignature
You can execute the `GetCompanySignature` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getCompanySignature(options?: ExecuteQueryOptions): QueryPromise<GetCompanySignatureData, undefined>;

interface GetCompanySignatureRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetCompanySignatureData, undefined>;
}
export const getCompanySignatureRef: GetCompanySignatureRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getCompanySignature(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetCompanySignatureData, undefined>;

interface GetCompanySignatureRef {
  ...
  (dc: DataConnect): QueryRef<GetCompanySignatureData, undefined>;
}
export const getCompanySignatureRef: GetCompanySignatureRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getCompanySignatureRef:
```typescript
const name = getCompanySignatureRef.operationName;
console.log(name);
```

### Variables
The `GetCompanySignature` query has no variables.
### Return Type
Recall that executing the `GetCompanySignature` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetCompanySignatureData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetCompanySignature`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getCompanySignature } from '@dataconnect/generated';


// Call the `getCompanySignature()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getCompanySignature();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getCompanySignature(dataConnect);

console.log(data.companySignatures);

// Or, you can use the `Promise` API.
getCompanySignature().then((response) => {
  const data = response.data;
  console.log(data.companySignatures);
});
```

### Using `GetCompanySignature`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getCompanySignatureRef } from '@dataconnect/generated';


// Call the `getCompanySignatureRef()` function to get a reference to the query.
const ref = getCompanySignatureRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getCompanySignatureRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.companySignatures);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.companySignatures);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `default` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateTicket
You can execute the `CreateTicket` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createTicket(vars: CreateTicketVariables): MutationPromise<CreateTicketData, CreateTicketVariables>;

interface CreateTicketRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateTicketVariables): MutationRef<CreateTicketData, CreateTicketVariables>;
}
export const createTicketRef: CreateTicketRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createTicket(dc: DataConnect, vars: CreateTicketVariables): MutationPromise<CreateTicketData, CreateTicketVariables>;

interface CreateTicketRef {
  ...
  (dc: DataConnect, vars: CreateTicketVariables): MutationRef<CreateTicketData, CreateTicketVariables>;
}
export const createTicketRef: CreateTicketRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createTicketRef:
```typescript
const name = createTicketRef.operationName;
console.log(name);
```

### Variables
The `CreateTicket` mutation requires an argument of type `CreateTicketVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `CreateTicket` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateTicketData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateTicketData {
  ticket_insert: Ticket_Key;
}
```
### Using `CreateTicket`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createTicket, CreateTicketVariables } from '@dataconnect/generated';

// The `CreateTicket` mutation requires an argument of type `CreateTicketVariables`:
const createTicketVars: CreateTicketVariables = {
  gmailThreadId: ..., 
  gmailMessageId: ..., 
  senderEmail: ..., 
  senderName: ..., // optional
  subject: ..., 
  bodyText: ..., 
  bodyHtml: ..., // optional
  receivedAt: ..., 
  status: ..., 
  classification: ..., // optional
  classificationConfidence: ..., // optional
};

// Call the `createTicket()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createTicket(createTicketVars);
// Variables can be defined inline as well.
const { data } = await createTicket({ gmailThreadId: ..., gmailMessageId: ..., senderEmail: ..., senderName: ..., subject: ..., bodyText: ..., bodyHtml: ..., receivedAt: ..., status: ..., classification: ..., classificationConfidence: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createTicket(dataConnect, createTicketVars);

console.log(data.ticket_insert);

// Or, you can use the `Promise` API.
createTicket(createTicketVars).then((response) => {
  const data = response.data;
  console.log(data.ticket_insert);
});
```

### Using `CreateTicket`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createTicketRef, CreateTicketVariables } from '@dataconnect/generated';

// The `CreateTicket` mutation requires an argument of type `CreateTicketVariables`:
const createTicketVars: CreateTicketVariables = {
  gmailThreadId: ..., 
  gmailMessageId: ..., 
  senderEmail: ..., 
  senderName: ..., // optional
  subject: ..., 
  bodyText: ..., 
  bodyHtml: ..., // optional
  receivedAt: ..., 
  status: ..., 
  classification: ..., // optional
  classificationConfidence: ..., // optional
};

// Call the `createTicketRef()` function to get a reference to the mutation.
const ref = createTicketRef(createTicketVars);
// Variables can be defined inline as well.
const ref = createTicketRef({ gmailThreadId: ..., gmailMessageId: ..., senderEmail: ..., senderName: ..., subject: ..., bodyText: ..., bodyHtml: ..., receivedAt: ..., status: ..., classification: ..., classificationConfidence: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createTicketRef(dataConnect, createTicketVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticket_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticket_insert);
});
```

## UpdateClassification
You can execute the `UpdateClassification` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateClassification(vars: UpdateClassificationVariables): MutationPromise<UpdateClassificationData, UpdateClassificationVariables>;

interface UpdateClassificationRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateClassificationVariables): MutationRef<UpdateClassificationData, UpdateClassificationVariables>;
}
export const updateClassificationRef: UpdateClassificationRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateClassification(dc: DataConnect, vars: UpdateClassificationVariables): MutationPromise<UpdateClassificationData, UpdateClassificationVariables>;

interface UpdateClassificationRef {
  ...
  (dc: DataConnect, vars: UpdateClassificationVariables): MutationRef<UpdateClassificationData, UpdateClassificationVariables>;
}
export const updateClassificationRef: UpdateClassificationRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateClassificationRef:
```typescript
const name = updateClassificationRef.operationName;
console.log(name);
```

### Variables
The `UpdateClassification` mutation requires an argument of type `UpdateClassificationVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateClassificationVariables {
  id: UUIDString;
  classification: string;
  classificationConfidence: number;
  classificationReasoning?: string | null;
  classificationSource: string;
}
```
### Return Type
Recall that executing the `UpdateClassification` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateClassificationData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateClassificationData {
  ticket_update?: Ticket_Key | null;
}
```
### Using `UpdateClassification`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateClassification, UpdateClassificationVariables } from '@dataconnect/generated';

// The `UpdateClassification` mutation requires an argument of type `UpdateClassificationVariables`:
const updateClassificationVars: UpdateClassificationVariables = {
  id: ..., 
  classification: ..., 
  classificationConfidence: ..., 
  classificationReasoning: ..., // optional
  classificationSource: ..., 
};

// Call the `updateClassification()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateClassification(updateClassificationVars);
// Variables can be defined inline as well.
const { data } = await updateClassification({ id: ..., classification: ..., classificationConfidence: ..., classificationReasoning: ..., classificationSource: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateClassification(dataConnect, updateClassificationVars);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
updateClassification(updateClassificationVars).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

### Using `UpdateClassification`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateClassificationRef, UpdateClassificationVariables } from '@dataconnect/generated';

// The `UpdateClassification` mutation requires an argument of type `UpdateClassificationVariables`:
const updateClassificationVars: UpdateClassificationVariables = {
  id: ..., 
  classification: ..., 
  classificationConfidence: ..., 
  classificationReasoning: ..., // optional
  classificationSource: ..., 
};

// Call the `updateClassificationRef()` function to get a reference to the mutation.
const ref = updateClassificationRef(updateClassificationVars);
// Variables can be defined inline as well.
const ref = updateClassificationRef({ id: ..., classification: ..., classificationConfidence: ..., classificationReasoning: ..., classificationSource: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateClassificationRef(dataConnect, updateClassificationVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

## ClaimTicket
You can execute the `ClaimTicket` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
claimTicket(vars: ClaimTicketVariables): MutationPromise<ClaimTicketData, ClaimTicketVariables>;

interface ClaimTicketRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ClaimTicketVariables): MutationRef<ClaimTicketData, ClaimTicketVariables>;
}
export const claimTicketRef: ClaimTicketRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
claimTicket(dc: DataConnect, vars: ClaimTicketVariables): MutationPromise<ClaimTicketData, ClaimTicketVariables>;

interface ClaimTicketRef {
  ...
  (dc: DataConnect, vars: ClaimTicketVariables): MutationRef<ClaimTicketData, ClaimTicketVariables>;
}
export const claimTicketRef: ClaimTicketRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the claimTicketRef:
```typescript
const name = claimTicketRef.operationName;
console.log(name);
```

### Variables
The `ClaimTicket` mutation requires an argument of type `ClaimTicketVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ClaimTicketVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `ClaimTicket` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ClaimTicketData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ClaimTicketData {
  ticket_updateMany: number;
}
```
### Using `ClaimTicket`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, claimTicket, ClaimTicketVariables } from '@dataconnect/generated';

// The `ClaimTicket` mutation requires an argument of type `ClaimTicketVariables`:
const claimTicketVars: ClaimTicketVariables = {
  id: ..., 
};

// Call the `claimTicket()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await claimTicket(claimTicketVars);
// Variables can be defined inline as well.
const { data } = await claimTicket({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await claimTicket(dataConnect, claimTicketVars);

console.log(data.ticket_updateMany);

// Or, you can use the `Promise` API.
claimTicket(claimTicketVars).then((response) => {
  const data = response.data;
  console.log(data.ticket_updateMany);
});
```

### Using `ClaimTicket`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, claimTicketRef, ClaimTicketVariables } from '@dataconnect/generated';

// The `ClaimTicket` mutation requires an argument of type `ClaimTicketVariables`:
const claimTicketVars: ClaimTicketVariables = {
  id: ..., 
};

// Call the `claimTicketRef()` function to get a reference to the mutation.
const ref = claimTicketRef(claimTicketVars);
// Variables can be defined inline as well.
const ref = claimTicketRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = claimTicketRef(dataConnect, claimTicketVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticket_updateMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticket_updateMany);
});
```

## CreateReplyAndResolve
You can execute the `CreateReplyAndResolve` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createReplyAndResolve(vars: CreateReplyAndResolveVariables): MutationPromise<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;

interface CreateReplyAndResolveRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateReplyAndResolveVariables): MutationRef<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
}
export const createReplyAndResolveRef: CreateReplyAndResolveRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createReplyAndResolve(dc: DataConnect, vars: CreateReplyAndResolveVariables): MutationPromise<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;

interface CreateReplyAndResolveRef {
  ...
  (dc: DataConnect, vars: CreateReplyAndResolveVariables): MutationRef<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
}
export const createReplyAndResolveRef: CreateReplyAndResolveRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createReplyAndResolveRef:
```typescript
const name = createReplyAndResolveRef.operationName;
console.log(name);
```

### Variables
The `CreateReplyAndResolve` mutation requires an argument of type `CreateReplyAndResolveVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateReplyAndResolveVariables {
  ticketId: UUIDString;
  body: string;
  sentBy: string;
  gmailMessageId: string;
  draftUsed: boolean;
  draftEdited: boolean;
}
```
### Return Type
Recall that executing the `CreateReplyAndResolve` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateReplyAndResolveData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateReplyAndResolveData {
  ticketReply_insert: TicketReply_Key;
  ticket_update?: Ticket_Key | null;
}
```
### Using `CreateReplyAndResolve`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createReplyAndResolve, CreateReplyAndResolveVariables } from '@dataconnect/generated';

// The `CreateReplyAndResolve` mutation requires an argument of type `CreateReplyAndResolveVariables`:
const createReplyAndResolveVars: CreateReplyAndResolveVariables = {
  ticketId: ..., 
  body: ..., 
  sentBy: ..., 
  gmailMessageId: ..., 
  draftUsed: ..., 
  draftEdited: ..., 
};

// Call the `createReplyAndResolve()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createReplyAndResolve(createReplyAndResolveVars);
// Variables can be defined inline as well.
const { data } = await createReplyAndResolve({ ticketId: ..., body: ..., sentBy: ..., gmailMessageId: ..., draftUsed: ..., draftEdited: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createReplyAndResolve(dataConnect, createReplyAndResolveVars);

console.log(data.ticketReply_insert);
console.log(data.ticket_update);

// Or, you can use the `Promise` API.
createReplyAndResolve(createReplyAndResolveVars).then((response) => {
  const data = response.data;
  console.log(data.ticketReply_insert);
  console.log(data.ticket_update);
});
```

### Using `CreateReplyAndResolve`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createReplyAndResolveRef, CreateReplyAndResolveVariables } from '@dataconnect/generated';

// The `CreateReplyAndResolve` mutation requires an argument of type `CreateReplyAndResolveVariables`:
const createReplyAndResolveVars: CreateReplyAndResolveVariables = {
  ticketId: ..., 
  body: ..., 
  sentBy: ..., 
  gmailMessageId: ..., 
  draftUsed: ..., 
  draftEdited: ..., 
};

// Call the `createReplyAndResolveRef()` function to get a reference to the mutation.
const ref = createReplyAndResolveRef(createReplyAndResolveVars);
// Variables can be defined inline as well.
const ref = createReplyAndResolveRef({ ticketId: ..., body: ..., sentBy: ..., gmailMessageId: ..., draftUsed: ..., draftEdited: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createReplyAndResolveRef(dataConnect, createReplyAndResolveVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticketReply_insert);
console.log(data.ticket_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticketReply_insert);
  console.log(data.ticket_update);
});
```

## SetTicketRead
You can execute the `SetTicketRead` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
setTicketRead(vars: SetTicketReadVariables): MutationPromise<SetTicketReadData, SetTicketReadVariables>;

interface SetTicketReadRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: SetTicketReadVariables): MutationRef<SetTicketReadData, SetTicketReadVariables>;
}
export const setTicketReadRef: SetTicketReadRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
setTicketRead(dc: DataConnect, vars: SetTicketReadVariables): MutationPromise<SetTicketReadData, SetTicketReadVariables>;

interface SetTicketReadRef {
  ...
  (dc: DataConnect, vars: SetTicketReadVariables): MutationRef<SetTicketReadData, SetTicketReadVariables>;
}
export const setTicketReadRef: SetTicketReadRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the setTicketReadRef:
```typescript
const name = setTicketReadRef.operationName;
console.log(name);
```

### Variables
The `SetTicketRead` mutation requires an argument of type `SetTicketReadVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface SetTicketReadVariables {
  id: UUIDString;
  isRead: boolean;
}
```
### Return Type
Recall that executing the `SetTicketRead` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SetTicketReadData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface SetTicketReadData {
  ticket_update?: Ticket_Key | null;
}
```
### Using `SetTicketRead`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, setTicketRead, SetTicketReadVariables } from '@dataconnect/generated';

// The `SetTicketRead` mutation requires an argument of type `SetTicketReadVariables`:
const setTicketReadVars: SetTicketReadVariables = {
  id: ..., 
  isRead: ..., 
};

// Call the `setTicketRead()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await setTicketRead(setTicketReadVars);
// Variables can be defined inline as well.
const { data } = await setTicketRead({ id: ..., isRead: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await setTicketRead(dataConnect, setTicketReadVars);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
setTicketRead(setTicketReadVars).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

### Using `SetTicketRead`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, setTicketReadRef, SetTicketReadVariables } from '@dataconnect/generated';

// The `SetTicketRead` mutation requires an argument of type `SetTicketReadVariables`:
const setTicketReadVars: SetTicketReadVariables = {
  id: ..., 
  isRead: ..., 
};

// Call the `setTicketReadRef()` function to get a reference to the mutation.
const ref = setTicketReadRef(setTicketReadVars);
// Variables can be defined inline as well.
const ref = setTicketReadRef({ id: ..., isRead: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = setTicketReadRef(dataConnect, setTicketReadVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

## SetTicketStatus
You can execute the `SetTicketStatus` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
setTicketStatus(vars: SetTicketStatusVariables): MutationPromise<SetTicketStatusData, SetTicketStatusVariables>;

interface SetTicketStatusRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: SetTicketStatusVariables): MutationRef<SetTicketStatusData, SetTicketStatusVariables>;
}
export const setTicketStatusRef: SetTicketStatusRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
setTicketStatus(dc: DataConnect, vars: SetTicketStatusVariables): MutationPromise<SetTicketStatusData, SetTicketStatusVariables>;

interface SetTicketStatusRef {
  ...
  (dc: DataConnect, vars: SetTicketStatusVariables): MutationRef<SetTicketStatusData, SetTicketStatusVariables>;
}
export const setTicketStatusRef: SetTicketStatusRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the setTicketStatusRef:
```typescript
const name = setTicketStatusRef.operationName;
console.log(name);
```

### Variables
The `SetTicketStatus` mutation requires an argument of type `SetTicketStatusVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface SetTicketStatusVariables {
  id: UUIDString;
  status: string;
}
```
### Return Type
Recall that executing the `SetTicketStatus` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SetTicketStatusData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface SetTicketStatusData {
  ticket_update?: Ticket_Key | null;
}
```
### Using `SetTicketStatus`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, setTicketStatus, SetTicketStatusVariables } from '@dataconnect/generated';

// The `SetTicketStatus` mutation requires an argument of type `SetTicketStatusVariables`:
const setTicketStatusVars: SetTicketStatusVariables = {
  id: ..., 
  status: ..., 
};

// Call the `setTicketStatus()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await setTicketStatus(setTicketStatusVars);
// Variables can be defined inline as well.
const { data } = await setTicketStatus({ id: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await setTicketStatus(dataConnect, setTicketStatusVars);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
setTicketStatus(setTicketStatusVars).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

### Using `SetTicketStatus`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, setTicketStatusRef, SetTicketStatusVariables } from '@dataconnect/generated';

// The `SetTicketStatus` mutation requires an argument of type `SetTicketStatusVariables`:
const setTicketStatusVars: SetTicketStatusVariables = {
  id: ..., 
  status: ..., 
};

// Call the `setTicketStatusRef()` function to get a reference to the mutation.
const ref = setTicketStatusRef(setTicketStatusVars);
// Variables can be defined inline as well.
const ref = setTicketStatusRef({ id: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = setTicketStatusRef(dataConnect, setTicketStatusVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

## AddReply
You can execute the `AddReply` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
addReply(vars: AddReplyVariables): MutationPromise<AddReplyData, AddReplyVariables>;

interface AddReplyRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: AddReplyVariables): MutationRef<AddReplyData, AddReplyVariables>;
}
export const addReplyRef: AddReplyRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
addReply(dc: DataConnect, vars: AddReplyVariables): MutationPromise<AddReplyData, AddReplyVariables>;

interface AddReplyRef {
  ...
  (dc: DataConnect, vars: AddReplyVariables): MutationRef<AddReplyData, AddReplyVariables>;
}
export const addReplyRef: AddReplyRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the addReplyRef:
```typescript
const name = addReplyRef.operationName;
console.log(name);
```

### Variables
The `AddReply` mutation requires an argument of type `AddReplyVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface AddReplyVariables {
  ticketId: UUIDString;
  body: string;
  sentBy: string;
  gmailMessageId: string;
}
```
### Return Type
Recall that executing the `AddReply` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `AddReplyData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface AddReplyData {
  ticketReply_insert: TicketReply_Key;
}
```
### Using `AddReply`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, addReply, AddReplyVariables } from '@dataconnect/generated';

// The `AddReply` mutation requires an argument of type `AddReplyVariables`:
const addReplyVars: AddReplyVariables = {
  ticketId: ..., 
  body: ..., 
  sentBy: ..., 
  gmailMessageId: ..., 
};

// Call the `addReply()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await addReply(addReplyVars);
// Variables can be defined inline as well.
const { data } = await addReply({ ticketId: ..., body: ..., sentBy: ..., gmailMessageId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await addReply(dataConnect, addReplyVars);

console.log(data.ticketReply_insert);

// Or, you can use the `Promise` API.
addReply(addReplyVars).then((response) => {
  const data = response.data;
  console.log(data.ticketReply_insert);
});
```

### Using `AddReply`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, addReplyRef, AddReplyVariables } from '@dataconnect/generated';

// The `AddReply` mutation requires an argument of type `AddReplyVariables`:
const addReplyVars: AddReplyVariables = {
  ticketId: ..., 
  body: ..., 
  sentBy: ..., 
  gmailMessageId: ..., 
};

// Call the `addReplyRef()` function to get a reference to the mutation.
const ref = addReplyRef(addReplyVars);
// Variables can be defined inline as well.
const ref = addReplyRef({ ticketId: ..., body: ..., sentBy: ..., gmailMessageId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = addReplyRef(dataConnect, addReplyVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticketReply_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticketReply_insert);
});
```

## ArchiveTicket
You can execute the `ArchiveTicket` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
archiveTicket(vars: ArchiveTicketVariables): MutationPromise<ArchiveTicketData, ArchiveTicketVariables>;

interface ArchiveTicketRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ArchiveTicketVariables): MutationRef<ArchiveTicketData, ArchiveTicketVariables>;
}
export const archiveTicketRef: ArchiveTicketRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
archiveTicket(dc: DataConnect, vars: ArchiveTicketVariables): MutationPromise<ArchiveTicketData, ArchiveTicketVariables>;

interface ArchiveTicketRef {
  ...
  (dc: DataConnect, vars: ArchiveTicketVariables): MutationRef<ArchiveTicketData, ArchiveTicketVariables>;
}
export const archiveTicketRef: ArchiveTicketRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the archiveTicketRef:
```typescript
const name = archiveTicketRef.operationName;
console.log(name);
```

### Variables
The `ArchiveTicket` mutation requires an argument of type `ArchiveTicketVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ArchiveTicketVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `ArchiveTicket` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ArchiveTicketData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ArchiveTicketData {
  ticket_update?: Ticket_Key | null;
}
```
### Using `ArchiveTicket`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, archiveTicket, ArchiveTicketVariables } from '@dataconnect/generated';

// The `ArchiveTicket` mutation requires an argument of type `ArchiveTicketVariables`:
const archiveTicketVars: ArchiveTicketVariables = {
  id: ..., 
};

// Call the `archiveTicket()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await archiveTicket(archiveTicketVars);
// Variables can be defined inline as well.
const { data } = await archiveTicket({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await archiveTicket(dataConnect, archiveTicketVars);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
archiveTicket(archiveTicketVars).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

### Using `ArchiveTicket`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, archiveTicketRef, ArchiveTicketVariables } from '@dataconnect/generated';

// The `ArchiveTicket` mutation requires an argument of type `ArchiveTicketVariables`:
const archiveTicketVars: ArchiveTicketVariables = {
  id: ..., 
};

// Call the `archiveTicketRef()` function to get a reference to the mutation.
const ref = archiveTicketRef(archiveTicketVars);
// Variables can be defined inline as well.
const ref = archiveTicketRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = archiveTicketRef(dataConnect, archiveTicketVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

## DeleteChunksByPage
You can execute the `DeleteChunksByPage` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteChunksByPage(vars: DeleteChunksByPageVariables): MutationPromise<DeleteChunksByPageData, DeleteChunksByPageVariables>;

interface DeleteChunksByPageRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteChunksByPageVariables): MutationRef<DeleteChunksByPageData, DeleteChunksByPageVariables>;
}
export const deleteChunksByPageRef: DeleteChunksByPageRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteChunksByPage(dc: DataConnect, vars: DeleteChunksByPageVariables): MutationPromise<DeleteChunksByPageData, DeleteChunksByPageVariables>;

interface DeleteChunksByPageRef {
  ...
  (dc: DataConnect, vars: DeleteChunksByPageVariables): MutationRef<DeleteChunksByPageData, DeleteChunksByPageVariables>;
}
export const deleteChunksByPageRef: DeleteChunksByPageRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteChunksByPageRef:
```typescript
const name = deleteChunksByPageRef.operationName;
console.log(name);
```

### Variables
The `DeleteChunksByPage` mutation requires an argument of type `DeleteChunksByPageVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteChunksByPageVariables {
  notionPageId: string;
}
```
### Return Type
Recall that executing the `DeleteChunksByPage` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteChunksByPageData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteChunksByPageData {
  kbChunk_deleteMany: number;
}
```
### Using `DeleteChunksByPage`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteChunksByPage, DeleteChunksByPageVariables } from '@dataconnect/generated';

// The `DeleteChunksByPage` mutation requires an argument of type `DeleteChunksByPageVariables`:
const deleteChunksByPageVars: DeleteChunksByPageVariables = {
  notionPageId: ..., 
};

// Call the `deleteChunksByPage()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteChunksByPage(deleteChunksByPageVars);
// Variables can be defined inline as well.
const { data } = await deleteChunksByPage({ notionPageId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteChunksByPage(dataConnect, deleteChunksByPageVars);

console.log(data.kbChunk_deleteMany);

// Or, you can use the `Promise` API.
deleteChunksByPage(deleteChunksByPageVars).then((response) => {
  const data = response.data;
  console.log(data.kbChunk_deleteMany);
});
```

### Using `DeleteChunksByPage`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteChunksByPageRef, DeleteChunksByPageVariables } from '@dataconnect/generated';

// The `DeleteChunksByPage` mutation requires an argument of type `DeleteChunksByPageVariables`:
const deleteChunksByPageVars: DeleteChunksByPageVariables = {
  notionPageId: ..., 
};

// Call the `deleteChunksByPageRef()` function to get a reference to the mutation.
const ref = deleteChunksByPageRef(deleteChunksByPageVars);
// Variables can be defined inline as well.
const ref = deleteChunksByPageRef({ notionPageId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteChunksByPageRef(dataConnect, deleteChunksByPageVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.kbChunk_deleteMany);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.kbChunk_deleteMany);
});
```

## InsertKbChunk
You can execute the `InsertKbChunk` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
insertKbChunk(vars: InsertKbChunkVariables): MutationPromise<InsertKbChunkData, InsertKbChunkVariables>;

interface InsertKbChunkRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: InsertKbChunkVariables): MutationRef<InsertKbChunkData, InsertKbChunkVariables>;
}
export const insertKbChunkRef: InsertKbChunkRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
insertKbChunk(dc: DataConnect, vars: InsertKbChunkVariables): MutationPromise<InsertKbChunkData, InsertKbChunkVariables>;

interface InsertKbChunkRef {
  ...
  (dc: DataConnect, vars: InsertKbChunkVariables): MutationRef<InsertKbChunkData, InsertKbChunkVariables>;
}
export const insertKbChunkRef: InsertKbChunkRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the insertKbChunkRef:
```typescript
const name = insertKbChunkRef.operationName;
console.log(name);
```

### Variables
The `InsertKbChunk` mutation requires an argument of type `InsertKbChunkVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface InsertKbChunkVariables {
  notionPageId: string;
  pageTitle: string;
  pageUrl: string;
  chunkIndex: number;
  content: string;
}
```
### Return Type
Recall that executing the `InsertKbChunk` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `InsertKbChunkData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface InsertKbChunkData {
  kbChunk_insert: KbChunk_Key;
}
```
### Using `InsertKbChunk`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, insertKbChunk, InsertKbChunkVariables } from '@dataconnect/generated';

// The `InsertKbChunk` mutation requires an argument of type `InsertKbChunkVariables`:
const insertKbChunkVars: InsertKbChunkVariables = {
  notionPageId: ..., 
  pageTitle: ..., 
  pageUrl: ..., 
  chunkIndex: ..., 
  content: ..., 
};

// Call the `insertKbChunk()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await insertKbChunk(insertKbChunkVars);
// Variables can be defined inline as well.
const { data } = await insertKbChunk({ notionPageId: ..., pageTitle: ..., pageUrl: ..., chunkIndex: ..., content: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await insertKbChunk(dataConnect, insertKbChunkVars);

console.log(data.kbChunk_insert);

// Or, you can use the `Promise` API.
insertKbChunk(insertKbChunkVars).then((response) => {
  const data = response.data;
  console.log(data.kbChunk_insert);
});
```

### Using `InsertKbChunk`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, insertKbChunkRef, InsertKbChunkVariables } from '@dataconnect/generated';

// The `InsertKbChunk` mutation requires an argument of type `InsertKbChunkVariables`:
const insertKbChunkVars: InsertKbChunkVariables = {
  notionPageId: ..., 
  pageTitle: ..., 
  pageUrl: ..., 
  chunkIndex: ..., 
  content: ..., 
};

// Call the `insertKbChunkRef()` function to get a reference to the mutation.
const ref = insertKbChunkRef(insertKbChunkVars);
// Variables can be defined inline as well.
const ref = insertKbChunkRef({ notionPageId: ..., pageTitle: ..., pageUrl: ..., chunkIndex: ..., content: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = insertKbChunkRef(dataConnect, insertKbChunkVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.kbChunk_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.kbChunk_insert);
});
```

## CreateDraft
You can execute the `CreateDraft` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createDraft(vars: CreateDraftVariables): MutationPromise<CreateDraftData, CreateDraftVariables>;

interface CreateDraftRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateDraftVariables): MutationRef<CreateDraftData, CreateDraftVariables>;
}
export const createDraftRef: CreateDraftRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createDraft(dc: DataConnect, vars: CreateDraftVariables): MutationPromise<CreateDraftData, CreateDraftVariables>;

interface CreateDraftRef {
  ...
  (dc: DataConnect, vars: CreateDraftVariables): MutationRef<CreateDraftData, CreateDraftVariables>;
}
export const createDraftRef: CreateDraftRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createDraftRef:
```typescript
const name = createDraftRef.operationName;
console.log(name);
```

### Variables
The `CreateDraft` mutation requires an argument of type `CreateDraftVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateDraftVariables {
  ticketId: UUIDString;
  body: string;
  model: string;
  citationsJson: string;
}
```
### Return Type
Recall that executing the `CreateDraft` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateDraftData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateDraftData {
  draft_insert: Draft_Key;
}
```
### Using `CreateDraft`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createDraft, CreateDraftVariables } from '@dataconnect/generated';

// The `CreateDraft` mutation requires an argument of type `CreateDraftVariables`:
const createDraftVars: CreateDraftVariables = {
  ticketId: ..., 
  body: ..., 
  model: ..., 
  citationsJson: ..., 
};

// Call the `createDraft()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createDraft(createDraftVars);
// Variables can be defined inline as well.
const { data } = await createDraft({ ticketId: ..., body: ..., model: ..., citationsJson: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createDraft(dataConnect, createDraftVars);

console.log(data.draft_insert);

// Or, you can use the `Promise` API.
createDraft(createDraftVars).then((response) => {
  const data = response.data;
  console.log(data.draft_insert);
});
```

### Using `CreateDraft`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createDraftRef, CreateDraftVariables } from '@dataconnect/generated';

// The `CreateDraft` mutation requires an argument of type `CreateDraftVariables`:
const createDraftVars: CreateDraftVariables = {
  ticketId: ..., 
  body: ..., 
  model: ..., 
  citationsJson: ..., 
};

// Call the `createDraftRef()` function to get a reference to the mutation.
const ref = createDraftRef(createDraftVars);
// Variables can be defined inline as well.
const ref = createDraftRef({ ticketId: ..., body: ..., model: ..., citationsJson: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createDraftRef(dataConnect, createDraftVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.draft_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.draft_insert);
});
```

## SetDraftRequestedAt
You can execute the `SetDraftRequestedAt` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
setDraftRequestedAt(vars: SetDraftRequestedAtVariables): MutationPromise<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;

interface SetDraftRequestedAtRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: SetDraftRequestedAtVariables): MutationRef<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;
}
export const setDraftRequestedAtRef: SetDraftRequestedAtRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
setDraftRequestedAt(dc: DataConnect, vars: SetDraftRequestedAtVariables): MutationPromise<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;

interface SetDraftRequestedAtRef {
  ...
  (dc: DataConnect, vars: SetDraftRequestedAtVariables): MutationRef<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;
}
export const setDraftRequestedAtRef: SetDraftRequestedAtRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the setDraftRequestedAtRef:
```typescript
const name = setDraftRequestedAtRef.operationName;
console.log(name);
```

### Variables
The `SetDraftRequestedAt` mutation requires an argument of type `SetDraftRequestedAtVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface SetDraftRequestedAtVariables {
  id: UUIDString;
  draftRequestedAt?: TimestampString | null;
}
```
### Return Type
Recall that executing the `SetDraftRequestedAt` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `SetDraftRequestedAtData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface SetDraftRequestedAtData {
  ticket_update?: Ticket_Key | null;
}
```
### Using `SetDraftRequestedAt`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, setDraftRequestedAt, SetDraftRequestedAtVariables } from '@dataconnect/generated';

// The `SetDraftRequestedAt` mutation requires an argument of type `SetDraftRequestedAtVariables`:
const setDraftRequestedAtVars: SetDraftRequestedAtVariables = {
  id: ..., 
  draftRequestedAt: ..., // optional
};

// Call the `setDraftRequestedAt()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await setDraftRequestedAt(setDraftRequestedAtVars);
// Variables can be defined inline as well.
const { data } = await setDraftRequestedAt({ id: ..., draftRequestedAt: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await setDraftRequestedAt(dataConnect, setDraftRequestedAtVars);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
setDraftRequestedAt(setDraftRequestedAtVars).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

### Using `SetDraftRequestedAt`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, setDraftRequestedAtRef, SetDraftRequestedAtVariables } from '@dataconnect/generated';

// The `SetDraftRequestedAt` mutation requires an argument of type `SetDraftRequestedAtVariables`:
const setDraftRequestedAtVars: SetDraftRequestedAtVariables = {
  id: ..., 
  draftRequestedAt: ..., // optional
};

// Call the `setDraftRequestedAtRef()` function to get a reference to the mutation.
const ref = setDraftRequestedAtRef(setDraftRequestedAtVars);
// Variables can be defined inline as well.
const ref = setDraftRequestedAtRef({ id: ..., draftRequestedAt: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = setDraftRequestedAtRef(dataConnect, setDraftRequestedAtVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticket_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticket_update);
});
```

## InsertAgentSignature
You can execute the `InsertAgentSignature` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
insertAgentSignature(vars: InsertAgentSignatureVariables): MutationPromise<InsertAgentSignatureData, InsertAgentSignatureVariables>;

interface InsertAgentSignatureRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: InsertAgentSignatureVariables): MutationRef<InsertAgentSignatureData, InsertAgentSignatureVariables>;
}
export const insertAgentSignatureRef: InsertAgentSignatureRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
insertAgentSignature(dc: DataConnect, vars: InsertAgentSignatureVariables): MutationPromise<InsertAgentSignatureData, InsertAgentSignatureVariables>;

interface InsertAgentSignatureRef {
  ...
  (dc: DataConnect, vars: InsertAgentSignatureVariables): MutationRef<InsertAgentSignatureData, InsertAgentSignatureVariables>;
}
export const insertAgentSignatureRef: InsertAgentSignatureRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the insertAgentSignatureRef:
```typescript
const name = insertAgentSignatureRef.operationName;
console.log(name);
```

### Variables
The `InsertAgentSignature` mutation requires an argument of type `InsertAgentSignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface InsertAgentSignatureVariables {
  agentEmail: string;
  displayName: string;
  title?: string | null;
  phone?: string | null;
  contactEmail?: string | null;
  bookMeetingUrl?: string | null;
}
```
### Return Type
Recall that executing the `InsertAgentSignature` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `InsertAgentSignatureData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface InsertAgentSignatureData {
  agentSignature_insert: AgentSignature_Key;
}
```
### Using `InsertAgentSignature`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, insertAgentSignature, InsertAgentSignatureVariables } from '@dataconnect/generated';

// The `InsertAgentSignature` mutation requires an argument of type `InsertAgentSignatureVariables`:
const insertAgentSignatureVars: InsertAgentSignatureVariables = {
  agentEmail: ..., 
  displayName: ..., 
  title: ..., // optional
  phone: ..., // optional
  contactEmail: ..., // optional
  bookMeetingUrl: ..., // optional
};

// Call the `insertAgentSignature()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await insertAgentSignature(insertAgentSignatureVars);
// Variables can be defined inline as well.
const { data } = await insertAgentSignature({ agentEmail: ..., displayName: ..., title: ..., phone: ..., contactEmail: ..., bookMeetingUrl: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await insertAgentSignature(dataConnect, insertAgentSignatureVars);

console.log(data.agentSignature_insert);

// Or, you can use the `Promise` API.
insertAgentSignature(insertAgentSignatureVars).then((response) => {
  const data = response.data;
  console.log(data.agentSignature_insert);
});
```

### Using `InsertAgentSignature`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, insertAgentSignatureRef, InsertAgentSignatureVariables } from '@dataconnect/generated';

// The `InsertAgentSignature` mutation requires an argument of type `InsertAgentSignatureVariables`:
const insertAgentSignatureVars: InsertAgentSignatureVariables = {
  agentEmail: ..., 
  displayName: ..., 
  title: ..., // optional
  phone: ..., // optional
  contactEmail: ..., // optional
  bookMeetingUrl: ..., // optional
};

// Call the `insertAgentSignatureRef()` function to get a reference to the mutation.
const ref = insertAgentSignatureRef(insertAgentSignatureVars);
// Variables can be defined inline as well.
const ref = insertAgentSignatureRef({ agentEmail: ..., displayName: ..., title: ..., phone: ..., contactEmail: ..., bookMeetingUrl: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = insertAgentSignatureRef(dataConnect, insertAgentSignatureVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.agentSignature_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.agentSignature_insert);
});
```

## UpdateAgentSignature
You can execute the `UpdateAgentSignature` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateAgentSignature(vars: UpdateAgentSignatureVariables): MutationPromise<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;

interface UpdateAgentSignatureRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateAgentSignatureVariables): MutationRef<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;
}
export const updateAgentSignatureRef: UpdateAgentSignatureRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateAgentSignature(dc: DataConnect, vars: UpdateAgentSignatureVariables): MutationPromise<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;

interface UpdateAgentSignatureRef {
  ...
  (dc: DataConnect, vars: UpdateAgentSignatureVariables): MutationRef<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;
}
export const updateAgentSignatureRef: UpdateAgentSignatureRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateAgentSignatureRef:
```typescript
const name = updateAgentSignatureRef.operationName;
console.log(name);
```

### Variables
The `UpdateAgentSignature` mutation requires an argument of type `UpdateAgentSignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateAgentSignatureVariables {
  id: UUIDString;
  displayName: string;
  title?: string | null;
  phone?: string | null;
  contactEmail?: string | null;
  bookMeetingUrl?: string | null;
}
```
### Return Type
Recall that executing the `UpdateAgentSignature` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateAgentSignatureData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateAgentSignatureData {
  agentSignature_update?: AgentSignature_Key | null;
}
```
### Using `UpdateAgentSignature`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateAgentSignature, UpdateAgentSignatureVariables } from '@dataconnect/generated';

// The `UpdateAgentSignature` mutation requires an argument of type `UpdateAgentSignatureVariables`:
const updateAgentSignatureVars: UpdateAgentSignatureVariables = {
  id: ..., 
  displayName: ..., 
  title: ..., // optional
  phone: ..., // optional
  contactEmail: ..., // optional
  bookMeetingUrl: ..., // optional
};

// Call the `updateAgentSignature()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateAgentSignature(updateAgentSignatureVars);
// Variables can be defined inline as well.
const { data } = await updateAgentSignature({ id: ..., displayName: ..., title: ..., phone: ..., contactEmail: ..., bookMeetingUrl: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateAgentSignature(dataConnect, updateAgentSignatureVars);

console.log(data.agentSignature_update);

// Or, you can use the `Promise` API.
updateAgentSignature(updateAgentSignatureVars).then((response) => {
  const data = response.data;
  console.log(data.agentSignature_update);
});
```

### Using `UpdateAgentSignature`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateAgentSignatureRef, UpdateAgentSignatureVariables } from '@dataconnect/generated';

// The `UpdateAgentSignature` mutation requires an argument of type `UpdateAgentSignatureVariables`:
const updateAgentSignatureVars: UpdateAgentSignatureVariables = {
  id: ..., 
  displayName: ..., 
  title: ..., // optional
  phone: ..., // optional
  contactEmail: ..., // optional
  bookMeetingUrl: ..., // optional
};

// Call the `updateAgentSignatureRef()` function to get a reference to the mutation.
const ref = updateAgentSignatureRef(updateAgentSignatureVars);
// Variables can be defined inline as well.
const ref = updateAgentSignatureRef({ id: ..., displayName: ..., title: ..., phone: ..., contactEmail: ..., bookMeetingUrl: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateAgentSignatureRef(dataConnect, updateAgentSignatureVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.agentSignature_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.agentSignature_update);
});
```

## InsertCompanySignature
You can execute the `InsertCompanySignature` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
insertCompanySignature(vars?: InsertCompanySignatureVariables): MutationPromise<InsertCompanySignatureData, InsertCompanySignatureVariables>;

interface InsertCompanySignatureRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars?: InsertCompanySignatureVariables): MutationRef<InsertCompanySignatureData, InsertCompanySignatureVariables>;
}
export const insertCompanySignatureRef: InsertCompanySignatureRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
insertCompanySignature(dc: DataConnect, vars?: InsertCompanySignatureVariables): MutationPromise<InsertCompanySignatureData, InsertCompanySignatureVariables>;

interface InsertCompanySignatureRef {
  ...
  (dc: DataConnect, vars?: InsertCompanySignatureVariables): MutationRef<InsertCompanySignatureData, InsertCompanySignatureVariables>;
}
export const insertCompanySignatureRef: InsertCompanySignatureRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the insertCompanySignatureRef:
```typescript
const name = insertCompanySignatureRef.operationName;
console.log(name);
```

### Variables
The `InsertCompanySignature` mutation has an optional argument of type `InsertCompanySignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `InsertCompanySignature` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `InsertCompanySignatureData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface InsertCompanySignatureData {
  companySignature_insert: CompanySignature_Key;
}
```
### Using `InsertCompanySignature`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, insertCompanySignature, InsertCompanySignatureVariables } from '@dataconnect/generated';

// The `InsertCompanySignature` mutation has an optional argument of type `InsertCompanySignatureVariables`:
const insertCompanySignatureVars: InsertCompanySignatureVariables = {
  greeting: ..., // optional
  logoBase64: ..., // optional
  logoMimeType: ..., // optional
  logoWidth: ..., // optional
  bannerBase64: ..., // optional
  bannerMimeType: ..., // optional
  bannerSize: ..., // optional
  companyName: ..., // optional
  website: ..., // optional
  legalName: ..., // optional
  detailsJson: ..., // optional
  tagline: ..., // optional
  disclaimer: ..., // optional
};

// Call the `insertCompanySignature()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await insertCompanySignature(insertCompanySignatureVars);
// Variables can be defined inline as well.
const { data } = await insertCompanySignature({ greeting: ..., logoBase64: ..., logoMimeType: ..., logoWidth: ..., bannerBase64: ..., bannerMimeType: ..., bannerSize: ..., companyName: ..., website: ..., legalName: ..., detailsJson: ..., tagline: ..., disclaimer: ..., });
// Since all variables are optional for this mutation, you can omit the `InsertCompanySignatureVariables` argument.
const { data } = await insertCompanySignature();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await insertCompanySignature(dataConnect, insertCompanySignatureVars);

console.log(data.companySignature_insert);

// Or, you can use the `Promise` API.
insertCompanySignature(insertCompanySignatureVars).then((response) => {
  const data = response.data;
  console.log(data.companySignature_insert);
});
```

### Using `InsertCompanySignature`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, insertCompanySignatureRef, InsertCompanySignatureVariables } from '@dataconnect/generated';

// The `InsertCompanySignature` mutation has an optional argument of type `InsertCompanySignatureVariables`:
const insertCompanySignatureVars: InsertCompanySignatureVariables = {
  greeting: ..., // optional
  logoBase64: ..., // optional
  logoMimeType: ..., // optional
  logoWidth: ..., // optional
  bannerBase64: ..., // optional
  bannerMimeType: ..., // optional
  bannerSize: ..., // optional
  companyName: ..., // optional
  website: ..., // optional
  legalName: ..., // optional
  detailsJson: ..., // optional
  tagline: ..., // optional
  disclaimer: ..., // optional
};

// Call the `insertCompanySignatureRef()` function to get a reference to the mutation.
const ref = insertCompanySignatureRef(insertCompanySignatureVars);
// Variables can be defined inline as well.
const ref = insertCompanySignatureRef({ greeting: ..., logoBase64: ..., logoMimeType: ..., logoWidth: ..., bannerBase64: ..., bannerMimeType: ..., bannerSize: ..., companyName: ..., website: ..., legalName: ..., detailsJson: ..., tagline: ..., disclaimer: ..., });
// Since all variables are optional for this mutation, you can omit the `InsertCompanySignatureVariables` argument.
const ref = insertCompanySignatureRef();

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = insertCompanySignatureRef(dataConnect, insertCompanySignatureVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.companySignature_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.companySignature_insert);
});
```

## UpdateCompanySignature
You can execute the `UpdateCompanySignature` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateCompanySignature(vars: UpdateCompanySignatureVariables): MutationPromise<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;

interface UpdateCompanySignatureRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateCompanySignatureVariables): MutationRef<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
}
export const updateCompanySignatureRef: UpdateCompanySignatureRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateCompanySignature(dc: DataConnect, vars: UpdateCompanySignatureVariables): MutationPromise<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;

interface UpdateCompanySignatureRef {
  ...
  (dc: DataConnect, vars: UpdateCompanySignatureVariables): MutationRef<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
}
export const updateCompanySignatureRef: UpdateCompanySignatureRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateCompanySignatureRef:
```typescript
const name = updateCompanySignatureRef.operationName;
console.log(name);
```

### Variables
The `UpdateCompanySignature` mutation requires an argument of type `UpdateCompanySignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `UpdateCompanySignature` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateCompanySignatureData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateCompanySignatureData {
  companySignature_update?: CompanySignature_Key | null;
}
```
### Using `UpdateCompanySignature`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateCompanySignature, UpdateCompanySignatureVariables } from '@dataconnect/generated';

// The `UpdateCompanySignature` mutation requires an argument of type `UpdateCompanySignatureVariables`:
const updateCompanySignatureVars: UpdateCompanySignatureVariables = {
  id: ..., 
  greeting: ..., // optional
  logoBase64: ..., // optional
  logoMimeType: ..., // optional
  logoWidth: ..., // optional
  bannerBase64: ..., // optional
  bannerMimeType: ..., // optional
  bannerSize: ..., // optional
  companyName: ..., // optional
  website: ..., // optional
  legalName: ..., // optional
  detailsJson: ..., // optional
  tagline: ..., // optional
  disclaimer: ..., // optional
};

// Call the `updateCompanySignature()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateCompanySignature(updateCompanySignatureVars);
// Variables can be defined inline as well.
const { data } = await updateCompanySignature({ id: ..., greeting: ..., logoBase64: ..., logoMimeType: ..., logoWidth: ..., bannerBase64: ..., bannerMimeType: ..., bannerSize: ..., companyName: ..., website: ..., legalName: ..., detailsJson: ..., tagline: ..., disclaimer: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateCompanySignature(dataConnect, updateCompanySignatureVars);

console.log(data.companySignature_update);

// Or, you can use the `Promise` API.
updateCompanySignature(updateCompanySignatureVars).then((response) => {
  const data = response.data;
  console.log(data.companySignature_update);
});
```

### Using `UpdateCompanySignature`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateCompanySignatureRef, UpdateCompanySignatureVariables } from '@dataconnect/generated';

// The `UpdateCompanySignature` mutation requires an argument of type `UpdateCompanySignatureVariables`:
const updateCompanySignatureVars: UpdateCompanySignatureVariables = {
  id: ..., 
  greeting: ..., // optional
  logoBase64: ..., // optional
  logoMimeType: ..., // optional
  logoWidth: ..., // optional
  bannerBase64: ..., // optional
  bannerMimeType: ..., // optional
  bannerSize: ..., // optional
  companyName: ..., // optional
  website: ..., // optional
  legalName: ..., // optional
  detailsJson: ..., // optional
  tagline: ..., // optional
  disclaimer: ..., // optional
};

// Call the `updateCompanySignatureRef()` function to get a reference to the mutation.
const ref = updateCompanySignatureRef(updateCompanySignatureVars);
// Variables can be defined inline as well.
const ref = updateCompanySignatureRef({ id: ..., greeting: ..., logoBase64: ..., logoMimeType: ..., logoWidth: ..., bannerBase64: ..., bannerMimeType: ..., bannerSize: ..., companyName: ..., website: ..., legalName: ..., detailsJson: ..., tagline: ..., disclaimer: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateCompanySignatureRef(dataConnect, updateCompanySignatureVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.companySignature_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.companySignature_update);
});
```

