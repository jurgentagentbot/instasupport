# Generated React README
This README will guide you through the process of using the generated React SDK package for the connector `default`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `JavaScript README`, you can find it at [`dataconnect-generated/README.md`](../README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

You can use this generated SDK by importing from the package `@dataconnect/generated/react` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#react).

# Table of Contents
- [**Overview**](#generated-react-readme)
- [**TanStack Query Firebase & TanStack React Query**](#tanstack-query-firebase-tanstack-react-query)
  - [*Package Installation*](#installing-tanstack-query-firebase-and-tanstack-react-query-packages)
  - [*Configuring TanStack Query*](#configuring-tanstack-query)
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

# TanStack Query Firebase & TanStack React Query
This SDK provides [React](https://react.dev/) hooks generated specific to your application, for the operations found in the connector `default`. These hooks are generated using [TanStack Query Firebase](https://react-query-firebase.invertase.dev/) by our partners at Invertase, a library built on top of [TanStack React Query v5](https://tanstack.com/query/v5/docs/framework/react/overview).

***You do not need to be familiar with Tanstack Query or Tanstack Query Firebase to use this SDK.*** However, you may find it useful to learn more about them, as they will empower you as a user of this Generated React SDK.

## Installing TanStack Query Firebase and TanStack React Query Packages
In order to use the React generated SDK, you must install the `TanStack React Query` and `TanStack Query Firebase` packages.
```bash
npm i --save @tanstack/react-query @tanstack-query-firebase/react
```
```bash
npm i --save firebase@latest # Note: React has a peer dependency on ^11.3.0
```

You can also follow the installation instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#tanstack-install), or the [TanStack Query Firebase documentation](https://react-query-firebase.invertase.dev/react) and [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/installation).

## Configuring TanStack Query
In order to use the React generated SDK in your application, you must wrap your application's component tree in a `QueryClientProvider` component from TanStack React Query. None of your generated React SDK hooks will work without this provider.

```javascript
import { QueryClientProvider } from '@tanstack/react-query';

// Create a TanStack Query client instance
const queryClient = new QueryClient()

function App() {
  return (
    // Provide the client to your App
    <QueryClientProvider client={queryClient}>
      <MyApplication />
    </QueryClientProvider>
  )
}
```

To learn more about `QueryClientProvider`, see the [TanStack React Query documentation](https://tanstack.com/query/latest/docs/framework/react/quick-start) and the [TanStack Query Firebase documentation](https://invertase.docs.page/tanstack-query-firebase/react#usage).

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `default`.

You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#emulator-react-angular).

```javascript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) using the hooks provided from your generated React SDK.

# Queries

The React generated SDK provides Query hook functions that call and return [`useDataConnectQuery`](https://react-query-firebase.invertase.dev/react/data-connect/querying) hooks from TanStack Query Firebase.

Calling these hook functions will return a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and the most recent data returned by the Query, among other things. To learn more about these hooks and how to use them, see the [TanStack Query Firebase documentation](https://react-query-firebase.invertase.dev/react/data-connect/querying).

TanStack React Query caches the results of your Queries, so using the same Query hook function in multiple places in your application allows the entire application to automatically see updates to that Query's data.

Query hooks execute their Queries automatically when called, and periodically refresh, unless you change the `queryOptions` for the Query. To learn how to stop a Query from automatically executing, including how to make a query "lazy", see the [TanStack React Query documentation](https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries).

To learn more about TanStack React Query's Queries, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/guides/queries).

## Using Query Hooks
Here's a general overview of how to use the generated Query hooks in your code:

- If the Query has no variables, the Query hook function does not require arguments.
- If the Query has any required variables, the Query hook function will require at least one argument: an object that contains all the required variables for the Query.
- If the Query has some required and some optional variables, only required variables are necessary in the variables argument object, and optional variables may be provided as well.
- If all of the Query's variables are optional, the Query hook function does not require any arguments.
- Query hook functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.
- Query hooks functions can be called with or without passing in an `options` argument of type `useDataConnectQueryOptions`. To learn more about the `options` argument, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/guides/query-options).
  - ***Special case:***  If the Query has all optional variables and you would like to provide an `options` argument to the Query hook function without providing any variables, you must pass `undefined` where you would normally pass the Query's variables, and then may provide the `options` argument.

Below are examples of how to use the `default` connector's generated Query hook functions to execute each Query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#operations-react-angular).

## ListTickets
You can execute the `ListTickets` Query using the following Query hook function, which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts):

```javascript
useListTickets(dc: DataConnect, options?: useDataConnectQueryOptions<ListTicketsData>): UseDataConnectQueryResult<ListTicketsData, undefined>;
```
You can also pass in a `DataConnect` instance to the Query hook function.
```javascript
useListTickets(options?: useDataConnectQueryOptions<ListTicketsData>): UseDataConnectQueryResult<ListTicketsData, undefined>;
```

### Variables
The `ListTickets` Query has no variables.
### Return Type
Recall that calling the `ListTickets` Query hook function returns a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and any data returned by the Query, among other things.

To check the status of a Query, use the `UseQueryResult.status` field. You can also check for pending / success / error status using the `UseQueryResult.isPending`, `UseQueryResult.isSuccess`, and `UseQueryResult.isError` fields.

To access the data returned by a Query, use the `UseQueryResult.data` field. The data for the `ListTickets` Query is of type `ListTicketsData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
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

To learn more about the `UseQueryResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery).

### Using `ListTickets`'s Query hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';
import { useListTickets } from '@dataconnect/generated/react'

export default function ListTicketsComponent() {
  // You don't have to do anything to "execute" the Query.
  // Call the Query hook function to get a `UseQueryResult` object which holds the state of your Query.
  const query = useListTickets();

  // You can also pass in a `DataConnect` instance to the Query hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const query = useListTickets(dataConnect);

  // You can also pass in a `useDataConnectQueryOptions` object to the Query hook function.
  const options = { staleTime: 5 * 1000 };
  const query = useListTickets(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectQueryOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = { staleTime: 5 * 1000 };
  const query = useListTickets(dataConnect, options);

  // Then, you can render your component dynamically based on the status of the Query.
  if (query.isPending) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  // If the Query is successful, you can access the data returned using the `UseQueryResult.data` field.
  if (query.isSuccess) {
    console.log(query.data.tickets);
  }
  return <div>Query execution {query.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## GetTicket
You can execute the `GetTicket` Query using the following Query hook function, which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts):

```javascript
useGetTicket(dc: DataConnect, vars: GetTicketVariables, options?: useDataConnectQueryOptions<GetTicketData>): UseDataConnectQueryResult<GetTicketData, GetTicketVariables>;
```
You can also pass in a `DataConnect` instance to the Query hook function.
```javascript
useGetTicket(vars: GetTicketVariables, options?: useDataConnectQueryOptions<GetTicketData>): UseDataConnectQueryResult<GetTicketData, GetTicketVariables>;
```

### Variables
The `GetTicket` Query requires an argument of type `GetTicketVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface GetTicketVariables {
  id: UUIDString;
}
```
### Return Type
Recall that calling the `GetTicket` Query hook function returns a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and any data returned by the Query, among other things.

To check the status of a Query, use the `UseQueryResult.status` field. You can also check for pending / success / error status using the `UseQueryResult.isPending`, `UseQueryResult.isSuccess`, and `UseQueryResult.isError` fields.

To access the data returned by a Query, use the `UseQueryResult.data` field. The data for the `GetTicket` Query is of type `GetTicketData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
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

To learn more about the `UseQueryResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery).

### Using `GetTicket`'s Query hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, GetTicketVariables } from '@dataconnect/generated';
import { useGetTicket } from '@dataconnect/generated/react'

export default function GetTicketComponent() {
  // The `useGetTicket` Query hook requires an argument of type `GetTicketVariables`:
  const getTicketVars: GetTicketVariables = {
    id: ..., 
  };

  // You don't have to do anything to "execute" the Query.
  // Call the Query hook function to get a `UseQueryResult` object which holds the state of your Query.
  const query = useGetTicket(getTicketVars);
  // Variables can be defined inline as well.
  const query = useGetTicket({ id: ..., });

  // You can also pass in a `DataConnect` instance to the Query hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const query = useGetTicket(dataConnect, getTicketVars);

  // You can also pass in a `useDataConnectQueryOptions` object to the Query hook function.
  const options = { staleTime: 5 * 1000 };
  const query = useGetTicket(getTicketVars, options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectQueryOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = { staleTime: 5 * 1000 };
  const query = useGetTicket(dataConnect, getTicketVars, options);

  // Then, you can render your component dynamically based on the status of the Query.
  if (query.isPending) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  // If the Query is successful, you can access the data returned using the `UseQueryResult.data` field.
  if (query.isSuccess) {
    console.log(query.data.ticket);
  }
  return <div>Query execution {query.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## GetTicketByThreadId
You can execute the `GetTicketByThreadId` Query using the following Query hook function, which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts):

```javascript
useGetTicketByThreadId(dc: DataConnect, vars: GetTicketByThreadIdVariables, options?: useDataConnectQueryOptions<GetTicketByThreadIdData>): UseDataConnectQueryResult<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;
```
You can also pass in a `DataConnect` instance to the Query hook function.
```javascript
useGetTicketByThreadId(vars: GetTicketByThreadIdVariables, options?: useDataConnectQueryOptions<GetTicketByThreadIdData>): UseDataConnectQueryResult<GetTicketByThreadIdData, GetTicketByThreadIdVariables>;
```

### Variables
The `GetTicketByThreadId` Query requires an argument of type `GetTicketByThreadIdVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface GetTicketByThreadIdVariables {
  gmailThreadId: string;
}
```
### Return Type
Recall that calling the `GetTicketByThreadId` Query hook function returns a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and any data returned by the Query, among other things.

To check the status of a Query, use the `UseQueryResult.status` field. You can also check for pending / success / error status using the `UseQueryResult.isPending`, `UseQueryResult.isSuccess`, and `UseQueryResult.isError` fields.

To access the data returned by a Query, use the `UseQueryResult.data` field. The data for the `GetTicketByThreadId` Query is of type `GetTicketByThreadIdData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface GetTicketByThreadIdData {
  tickets: ({
    id: UUIDString;
    bodyHtml?: string | null;
  } & Ticket_Key)[];
}
```

To learn more about the `UseQueryResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery).

### Using `GetTicketByThreadId`'s Query hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, GetTicketByThreadIdVariables } from '@dataconnect/generated';
import { useGetTicketByThreadId } from '@dataconnect/generated/react'

export default function GetTicketByThreadIdComponent() {
  // The `useGetTicketByThreadId` Query hook requires an argument of type `GetTicketByThreadIdVariables`:
  const getTicketByThreadIdVars: GetTicketByThreadIdVariables = {
    gmailThreadId: ..., 
  };

  // You don't have to do anything to "execute" the Query.
  // Call the Query hook function to get a `UseQueryResult` object which holds the state of your Query.
  const query = useGetTicketByThreadId(getTicketByThreadIdVars);
  // Variables can be defined inline as well.
  const query = useGetTicketByThreadId({ gmailThreadId: ..., });

  // You can also pass in a `DataConnect` instance to the Query hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const query = useGetTicketByThreadId(dataConnect, getTicketByThreadIdVars);

  // You can also pass in a `useDataConnectQueryOptions` object to the Query hook function.
  const options = { staleTime: 5 * 1000 };
  const query = useGetTicketByThreadId(getTicketByThreadIdVars, options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectQueryOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = { staleTime: 5 * 1000 };
  const query = useGetTicketByThreadId(dataConnect, getTicketByThreadIdVars, options);

  // Then, you can render your component dynamically based on the status of the Query.
  if (query.isPending) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  // If the Query is successful, you can access the data returned using the `UseQueryResult.data` field.
  if (query.isSuccess) {
    console.log(query.data.tickets);
  }
  return <div>Query execution {query.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## SearchKbChunks
You can execute the `SearchKbChunks` Query using the following Query hook function, which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts):

```javascript
useSearchKbChunks(dc: DataConnect, vars: SearchKbChunksVariables, options?: useDataConnectQueryOptions<SearchKbChunksData>): UseDataConnectQueryResult<SearchKbChunksData, SearchKbChunksVariables>;
```
You can also pass in a `DataConnect` instance to the Query hook function.
```javascript
useSearchKbChunks(vars: SearchKbChunksVariables, options?: useDataConnectQueryOptions<SearchKbChunksData>): UseDataConnectQueryResult<SearchKbChunksData, SearchKbChunksVariables>;
```

### Variables
The `SearchKbChunks` Query requires an argument of type `SearchKbChunksVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface SearchKbChunksVariables {
  query: string;
  k: number;
}
```
### Return Type
Recall that calling the `SearchKbChunks` Query hook function returns a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and any data returned by the Query, among other things.

To check the status of a Query, use the `UseQueryResult.status` field. You can also check for pending / success / error status using the `UseQueryResult.isPending`, `UseQueryResult.isSuccess`, and `UseQueryResult.isError` fields.

To access the data returned by a Query, use the `UseQueryResult.data` field. The data for the `SearchKbChunks` Query is of type `SearchKbChunksData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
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

To learn more about the `UseQueryResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery).

### Using `SearchKbChunks`'s Query hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, SearchKbChunksVariables } from '@dataconnect/generated';
import { useSearchKbChunks } from '@dataconnect/generated/react'

export default function SearchKbChunksComponent() {
  // The `useSearchKbChunks` Query hook requires an argument of type `SearchKbChunksVariables`:
  const searchKbChunksVars: SearchKbChunksVariables = {
    query: ..., 
    k: ..., 
  };

  // You don't have to do anything to "execute" the Query.
  // Call the Query hook function to get a `UseQueryResult` object which holds the state of your Query.
  const query = useSearchKbChunks(searchKbChunksVars);
  // Variables can be defined inline as well.
  const query = useSearchKbChunks({ query: ..., k: ..., });

  // You can also pass in a `DataConnect` instance to the Query hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const query = useSearchKbChunks(dataConnect, searchKbChunksVars);

  // You can also pass in a `useDataConnectQueryOptions` object to the Query hook function.
  const options = { staleTime: 5 * 1000 };
  const query = useSearchKbChunks(searchKbChunksVars, options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectQueryOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = { staleTime: 5 * 1000 };
  const query = useSearchKbChunks(dataConnect, searchKbChunksVars, options);

  // Then, you can render your component dynamically based on the status of the Query.
  if (query.isPending) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  // If the Query is successful, you can access the data returned using the `UseQueryResult.data` field.
  if (query.isSuccess) {
    console.log(query.data.kbChunks_embedding_similarity);
  }
  return <div>Query execution {query.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## GetKbPagesByIds
You can execute the `GetKbPagesByIds` Query using the following Query hook function, which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts):

```javascript
useGetKbPagesByIds(dc: DataConnect, vars: GetKbPagesByIdsVariables, options?: useDataConnectQueryOptions<GetKbPagesByIdsData>): UseDataConnectQueryResult<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;
```
You can also pass in a `DataConnect` instance to the Query hook function.
```javascript
useGetKbPagesByIds(vars: GetKbPagesByIdsVariables, options?: useDataConnectQueryOptions<GetKbPagesByIdsData>): UseDataConnectQueryResult<GetKbPagesByIdsData, GetKbPagesByIdsVariables>;
```

### Variables
The `GetKbPagesByIds` Query requires an argument of type `GetKbPagesByIdsVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface GetKbPagesByIdsVariables {
  ids: string[];
  limit: number;
}
```
### Return Type
Recall that calling the `GetKbPagesByIds` Query hook function returns a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and any data returned by the Query, among other things.

To check the status of a Query, use the `UseQueryResult.status` field. You can also check for pending / success / error status using the `UseQueryResult.isPending`, `UseQueryResult.isSuccess`, and `UseQueryResult.isError` fields.

To access the data returned by a Query, use the `UseQueryResult.data` field. The data for the `GetKbPagesByIds` Query is of type `GetKbPagesByIdsData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface GetKbPagesByIdsData {
  kbChunks: ({
    notionPageId: string;
    pageTitle: string;
    pageUrl: string;
  })[];
}
```

To learn more about the `UseQueryResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery).

### Using `GetKbPagesByIds`'s Query hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, GetKbPagesByIdsVariables } from '@dataconnect/generated';
import { useGetKbPagesByIds } from '@dataconnect/generated/react'

export default function GetKbPagesByIdsComponent() {
  // The `useGetKbPagesByIds` Query hook requires an argument of type `GetKbPagesByIdsVariables`:
  const getKbPagesByIdsVars: GetKbPagesByIdsVariables = {
    ids: ..., 
    limit: ..., 
  };

  // You don't have to do anything to "execute" the Query.
  // Call the Query hook function to get a `UseQueryResult` object which holds the state of your Query.
  const query = useGetKbPagesByIds(getKbPagesByIdsVars);
  // Variables can be defined inline as well.
  const query = useGetKbPagesByIds({ ids: ..., limit: ..., });

  // You can also pass in a `DataConnect` instance to the Query hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const query = useGetKbPagesByIds(dataConnect, getKbPagesByIdsVars);

  // You can also pass in a `useDataConnectQueryOptions` object to the Query hook function.
  const options = { staleTime: 5 * 1000 };
  const query = useGetKbPagesByIds(getKbPagesByIdsVars, options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectQueryOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = { staleTime: 5 * 1000 };
  const query = useGetKbPagesByIds(dataConnect, getKbPagesByIdsVars, options);

  // Then, you can render your component dynamically based on the status of the Query.
  if (query.isPending) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  // If the Query is successful, you can access the data returned using the `UseQueryResult.data` field.
  if (query.isSuccess) {
    console.log(query.data.kbChunks);
  }
  return <div>Query execution {query.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## ListKbPageIds
You can execute the `ListKbPageIds` Query using the following Query hook function, which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts):

```javascript
useListKbPageIds(dc: DataConnect, vars: ListKbPageIdsVariables, options?: useDataConnectQueryOptions<ListKbPageIdsData>): UseDataConnectQueryResult<ListKbPageIdsData, ListKbPageIdsVariables>;
```
You can also pass in a `DataConnect` instance to the Query hook function.
```javascript
useListKbPageIds(vars: ListKbPageIdsVariables, options?: useDataConnectQueryOptions<ListKbPageIdsData>): UseDataConnectQueryResult<ListKbPageIdsData, ListKbPageIdsVariables>;
```

### Variables
The `ListKbPageIds` Query requires an argument of type `ListKbPageIdsVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface ListKbPageIdsVariables {
  limit: number;
}
```
### Return Type
Recall that calling the `ListKbPageIds` Query hook function returns a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and any data returned by the Query, among other things.

To check the status of a Query, use the `UseQueryResult.status` field. You can also check for pending / success / error status using the `UseQueryResult.isPending`, `UseQueryResult.isSuccess`, and `UseQueryResult.isError` fields.

To access the data returned by a Query, use the `UseQueryResult.data` field. The data for the `ListKbPageIds` Query is of type `ListKbPageIdsData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface ListKbPageIdsData {
  kbChunks: ({
    notionPageId: string;
  })[];
}
```

To learn more about the `UseQueryResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery).

### Using `ListKbPageIds`'s Query hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, ListKbPageIdsVariables } from '@dataconnect/generated';
import { useListKbPageIds } from '@dataconnect/generated/react'

export default function ListKbPageIdsComponent() {
  // The `useListKbPageIds` Query hook requires an argument of type `ListKbPageIdsVariables`:
  const listKbPageIdsVars: ListKbPageIdsVariables = {
    limit: ..., 
  };

  // You don't have to do anything to "execute" the Query.
  // Call the Query hook function to get a `UseQueryResult` object which holds the state of your Query.
  const query = useListKbPageIds(listKbPageIdsVars);
  // Variables can be defined inline as well.
  const query = useListKbPageIds({ limit: ..., });

  // You can also pass in a `DataConnect` instance to the Query hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const query = useListKbPageIds(dataConnect, listKbPageIdsVars);

  // You can also pass in a `useDataConnectQueryOptions` object to the Query hook function.
  const options = { staleTime: 5 * 1000 };
  const query = useListKbPageIds(listKbPageIdsVars, options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectQueryOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = { staleTime: 5 * 1000 };
  const query = useListKbPageIds(dataConnect, listKbPageIdsVars, options);

  // Then, you can render your component dynamically based on the status of the Query.
  if (query.isPending) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  // If the Query is successful, you can access the data returned using the `UseQueryResult.data` field.
  if (query.isSuccess) {
    console.log(query.data.kbChunks);
  }
  return <div>Query execution {query.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## GetAgentSignature
You can execute the `GetAgentSignature` Query using the following Query hook function, which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts):

```javascript
useGetAgentSignature(dc: DataConnect, vars: GetAgentSignatureVariables, options?: useDataConnectQueryOptions<GetAgentSignatureData>): UseDataConnectQueryResult<GetAgentSignatureData, GetAgentSignatureVariables>;
```
You can also pass in a `DataConnect` instance to the Query hook function.
```javascript
useGetAgentSignature(vars: GetAgentSignatureVariables, options?: useDataConnectQueryOptions<GetAgentSignatureData>): UseDataConnectQueryResult<GetAgentSignatureData, GetAgentSignatureVariables>;
```

### Variables
The `GetAgentSignature` Query requires an argument of type `GetAgentSignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface GetAgentSignatureVariables {
  agentEmail: string;
}
```
### Return Type
Recall that calling the `GetAgentSignature` Query hook function returns a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and any data returned by the Query, among other things.

To check the status of a Query, use the `UseQueryResult.status` field. You can also check for pending / success / error status using the `UseQueryResult.isPending`, `UseQueryResult.isSuccess`, and `UseQueryResult.isError` fields.

To access the data returned by a Query, use the `UseQueryResult.data` field. The data for the `GetAgentSignature` Query is of type `GetAgentSignatureData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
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

To learn more about the `UseQueryResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery).

### Using `GetAgentSignature`'s Query hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, GetAgentSignatureVariables } from '@dataconnect/generated';
import { useGetAgentSignature } from '@dataconnect/generated/react'

export default function GetAgentSignatureComponent() {
  // The `useGetAgentSignature` Query hook requires an argument of type `GetAgentSignatureVariables`:
  const getAgentSignatureVars: GetAgentSignatureVariables = {
    agentEmail: ..., 
  };

  // You don't have to do anything to "execute" the Query.
  // Call the Query hook function to get a `UseQueryResult` object which holds the state of your Query.
  const query = useGetAgentSignature(getAgentSignatureVars);
  // Variables can be defined inline as well.
  const query = useGetAgentSignature({ agentEmail: ..., });

  // You can also pass in a `DataConnect` instance to the Query hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const query = useGetAgentSignature(dataConnect, getAgentSignatureVars);

  // You can also pass in a `useDataConnectQueryOptions` object to the Query hook function.
  const options = { staleTime: 5 * 1000 };
  const query = useGetAgentSignature(getAgentSignatureVars, options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectQueryOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = { staleTime: 5 * 1000 };
  const query = useGetAgentSignature(dataConnect, getAgentSignatureVars, options);

  // Then, you can render your component dynamically based on the status of the Query.
  if (query.isPending) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  // If the Query is successful, you can access the data returned using the `UseQueryResult.data` field.
  if (query.isSuccess) {
    console.log(query.data.agentSignatures);
  }
  return <div>Query execution {query.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## GetCompanySignature
You can execute the `GetCompanySignature` Query using the following Query hook function, which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts):

```javascript
useGetCompanySignature(dc: DataConnect, options?: useDataConnectQueryOptions<GetCompanySignatureData>): UseDataConnectQueryResult<GetCompanySignatureData, undefined>;
```
You can also pass in a `DataConnect` instance to the Query hook function.
```javascript
useGetCompanySignature(options?: useDataConnectQueryOptions<GetCompanySignatureData>): UseDataConnectQueryResult<GetCompanySignatureData, undefined>;
```

### Variables
The `GetCompanySignature` Query has no variables.
### Return Type
Recall that calling the `GetCompanySignature` Query hook function returns a `UseQueryResult` object. This object holds the state of your Query, including whether the Query is loading, has completed, or has succeeded/failed, and any data returned by the Query, among other things.

To check the status of a Query, use the `UseQueryResult.status` field. You can also check for pending / success / error status using the `UseQueryResult.isPending`, `UseQueryResult.isSuccess`, and `UseQueryResult.isError` fields.

To access the data returned by a Query, use the `UseQueryResult.data` field. The data for the `GetCompanySignature` Query is of type `GetCompanySignatureData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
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

To learn more about the `UseQueryResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery).

### Using `GetCompanySignature`'s Query hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';
import { useGetCompanySignature } from '@dataconnect/generated/react'

export default function GetCompanySignatureComponent() {
  // You don't have to do anything to "execute" the Query.
  // Call the Query hook function to get a `UseQueryResult` object which holds the state of your Query.
  const query = useGetCompanySignature();

  // You can also pass in a `DataConnect` instance to the Query hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const query = useGetCompanySignature(dataConnect);

  // You can also pass in a `useDataConnectQueryOptions` object to the Query hook function.
  const options = { staleTime: 5 * 1000 };
  const query = useGetCompanySignature(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectQueryOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = { staleTime: 5 * 1000 };
  const query = useGetCompanySignature(dataConnect, options);

  // Then, you can render your component dynamically based on the status of the Query.
  if (query.isPending) {
    return <div>Loading...</div>;
  }

  if (query.isError) {
    return <div>Error: {query.error.message}</div>;
  }

  // If the Query is successful, you can access the data returned using the `UseQueryResult.data` field.
  if (query.isSuccess) {
    console.log(query.data.companySignatures);
  }
  return <div>Query execution {query.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

# Mutations

The React generated SDK provides Mutations hook functions that call and return [`useDataConnectMutation`](https://react-query-firebase.invertase.dev/react/data-connect/mutations) hooks from TanStack Query Firebase.

Calling these hook functions will return a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, and the most recent data returned by the Mutation, among other things. To learn more about these hooks and how to use them, see the [TanStack Query Firebase documentation](https://react-query-firebase.invertase.dev/react/data-connect/mutations).

Mutation hooks do not execute their Mutations automatically when called. Rather, after calling the Mutation hook function and getting a `UseMutationResult` object, you must call the `UseMutationResult.mutate()` function to execute the Mutation.

To learn more about TanStack React Query's Mutations, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/guides/mutations).

## Using Mutation Hooks
Here's a general overview of how to use the generated Mutation hooks in your code:

- Mutation hook functions are not called with the arguments to the Mutation. Instead, arguments are passed to `UseMutationResult.mutate()`.
- If the Mutation has no variables, the `mutate()` function does not require arguments.
- If the Mutation has any required variables, the `mutate()` function will require at least one argument: an object that contains all the required variables for the Mutation.
- If the Mutation has some required and some optional variables, only required variables are necessary in the variables argument object, and optional variables may be provided as well.
- If all of the Mutation's variables are optional, the Mutation hook function does not require any arguments.
- Mutation hook functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.
- Mutation hooks also accept an `options` argument of type `useDataConnectMutationOptions`. To learn more about the `options` argument, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/guides/mutations#mutation-side-effects).
  - `UseMutationResult.mutate()` also accepts an `options` argument of type `useDataConnectMutationOptions`.
  - ***Special case:*** If the Mutation has no arguments (or all optional arguments and you wish to provide none), and you want to pass `options` to `UseMutationResult.mutate()`, you must pass `undefined` where you would normally pass the Mutation's arguments, and then may provide the options argument.

Below are examples of how to use the `default` connector's generated Mutation hook functions to execute each Mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#operations-react-angular).

## CreateTicket
You can execute the `CreateTicket` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useCreateTicket(options?: useDataConnectMutationOptions<CreateTicketData, FirebaseError, CreateTicketVariables>): UseDataConnectMutationResult<CreateTicketData, CreateTicketVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useCreateTicket(dc: DataConnect, options?: useDataConnectMutationOptions<CreateTicketData, FirebaseError, CreateTicketVariables>): UseDataConnectMutationResult<CreateTicketData, CreateTicketVariables>;
```

### Variables
The `CreateTicket` Mutation requires an argument of type `CreateTicketVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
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
Recall that calling the `CreateTicket` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `CreateTicket` Mutation is of type `CreateTicketData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface CreateTicketData {
  ticket_insert: Ticket_Key;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `CreateTicket`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, CreateTicketVariables } from '@dataconnect/generated';
import { useCreateTicket } from '@dataconnect/generated/react'

export default function CreateTicketComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useCreateTicket();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useCreateTicket(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useCreateTicket(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useCreateTicket(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useCreateTicket` Mutation requires an argument of type `CreateTicketVariables`:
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
  mutation.mutate(createTicketVars);
  // Variables can be defined inline as well.
  mutation.mutate({ gmailThreadId: ..., gmailMessageId: ..., senderEmail: ..., senderName: ..., subject: ..., bodyText: ..., bodyHtml: ..., receivedAt: ..., status: ..., classification: ..., classificationConfidence: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(createTicketVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticket_insert);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## UpdateClassification
You can execute the `UpdateClassification` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useUpdateClassification(options?: useDataConnectMutationOptions<UpdateClassificationData, FirebaseError, UpdateClassificationVariables>): UseDataConnectMutationResult<UpdateClassificationData, UpdateClassificationVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useUpdateClassification(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateClassificationData, FirebaseError, UpdateClassificationVariables>): UseDataConnectMutationResult<UpdateClassificationData, UpdateClassificationVariables>;
```

### Variables
The `UpdateClassification` Mutation requires an argument of type `UpdateClassificationVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface UpdateClassificationVariables {
  id: UUIDString;
  classification: string;
  classificationConfidence: number;
  classificationReasoning?: string | null;
  classificationSource: string;
}
```
### Return Type
Recall that calling the `UpdateClassification` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `UpdateClassification` Mutation is of type `UpdateClassificationData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface UpdateClassificationData {
  ticket_update?: Ticket_Key | null;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `UpdateClassification`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, UpdateClassificationVariables } from '@dataconnect/generated';
import { useUpdateClassification } from '@dataconnect/generated/react'

export default function UpdateClassificationComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useUpdateClassification();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useUpdateClassification(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useUpdateClassification(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useUpdateClassification(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useUpdateClassification` Mutation requires an argument of type `UpdateClassificationVariables`:
  const updateClassificationVars: UpdateClassificationVariables = {
    id: ..., 
    classification: ..., 
    classificationConfidence: ..., 
    classificationReasoning: ..., // optional
    classificationSource: ..., 
  };
  mutation.mutate(updateClassificationVars);
  // Variables can be defined inline as well.
  mutation.mutate({ id: ..., classification: ..., classificationConfidence: ..., classificationReasoning: ..., classificationSource: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(updateClassificationVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticket_update);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## ClaimTicket
You can execute the `ClaimTicket` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useClaimTicket(options?: useDataConnectMutationOptions<ClaimTicketData, FirebaseError, ClaimTicketVariables>): UseDataConnectMutationResult<ClaimTicketData, ClaimTicketVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useClaimTicket(dc: DataConnect, options?: useDataConnectMutationOptions<ClaimTicketData, FirebaseError, ClaimTicketVariables>): UseDataConnectMutationResult<ClaimTicketData, ClaimTicketVariables>;
```

### Variables
The `ClaimTicket` Mutation requires an argument of type `ClaimTicketVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface ClaimTicketVariables {
  id: UUIDString;
}
```
### Return Type
Recall that calling the `ClaimTicket` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `ClaimTicket` Mutation is of type `ClaimTicketData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface ClaimTicketData {
  ticket_updateMany: number;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `ClaimTicket`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, ClaimTicketVariables } from '@dataconnect/generated';
import { useClaimTicket } from '@dataconnect/generated/react'

export default function ClaimTicketComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useClaimTicket();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useClaimTicket(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useClaimTicket(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useClaimTicket(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useClaimTicket` Mutation requires an argument of type `ClaimTicketVariables`:
  const claimTicketVars: ClaimTicketVariables = {
    id: ..., 
  };
  mutation.mutate(claimTicketVars);
  // Variables can be defined inline as well.
  mutation.mutate({ id: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(claimTicketVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticket_updateMany);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## CreateReplyAndResolve
You can execute the `CreateReplyAndResolve` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useCreateReplyAndResolve(options?: useDataConnectMutationOptions<CreateReplyAndResolveData, FirebaseError, CreateReplyAndResolveVariables>): UseDataConnectMutationResult<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useCreateReplyAndResolve(dc: DataConnect, options?: useDataConnectMutationOptions<CreateReplyAndResolveData, FirebaseError, CreateReplyAndResolveVariables>): UseDataConnectMutationResult<CreateReplyAndResolveData, CreateReplyAndResolveVariables>;
```

### Variables
The `CreateReplyAndResolve` Mutation requires an argument of type `CreateReplyAndResolveVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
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
Recall that calling the `CreateReplyAndResolve` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `CreateReplyAndResolve` Mutation is of type `CreateReplyAndResolveData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface CreateReplyAndResolveData {
  ticketReply_insert: TicketReply_Key;
  ticket_update?: Ticket_Key | null;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `CreateReplyAndResolve`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, CreateReplyAndResolveVariables } from '@dataconnect/generated';
import { useCreateReplyAndResolve } from '@dataconnect/generated/react'

export default function CreateReplyAndResolveComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useCreateReplyAndResolve();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useCreateReplyAndResolve(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useCreateReplyAndResolve(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useCreateReplyAndResolve(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useCreateReplyAndResolve` Mutation requires an argument of type `CreateReplyAndResolveVariables`:
  const createReplyAndResolveVars: CreateReplyAndResolveVariables = {
    ticketId: ..., 
    body: ..., 
    sentBy: ..., 
    gmailMessageId: ..., 
    draftUsed: ..., 
    draftEdited: ..., 
  };
  mutation.mutate(createReplyAndResolveVars);
  // Variables can be defined inline as well.
  mutation.mutate({ ticketId: ..., body: ..., sentBy: ..., gmailMessageId: ..., draftUsed: ..., draftEdited: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(createReplyAndResolveVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticketReply_insert);
    console.log(mutation.data.ticket_update);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## SetTicketRead
You can execute the `SetTicketRead` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useSetTicketRead(options?: useDataConnectMutationOptions<SetTicketReadData, FirebaseError, SetTicketReadVariables>): UseDataConnectMutationResult<SetTicketReadData, SetTicketReadVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useSetTicketRead(dc: DataConnect, options?: useDataConnectMutationOptions<SetTicketReadData, FirebaseError, SetTicketReadVariables>): UseDataConnectMutationResult<SetTicketReadData, SetTicketReadVariables>;
```

### Variables
The `SetTicketRead` Mutation requires an argument of type `SetTicketReadVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface SetTicketReadVariables {
  id: UUIDString;
  isRead: boolean;
}
```
### Return Type
Recall that calling the `SetTicketRead` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `SetTicketRead` Mutation is of type `SetTicketReadData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface SetTicketReadData {
  ticket_update?: Ticket_Key | null;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `SetTicketRead`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, SetTicketReadVariables } from '@dataconnect/generated';
import { useSetTicketRead } from '@dataconnect/generated/react'

export default function SetTicketReadComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useSetTicketRead();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useSetTicketRead(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useSetTicketRead(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useSetTicketRead(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useSetTicketRead` Mutation requires an argument of type `SetTicketReadVariables`:
  const setTicketReadVars: SetTicketReadVariables = {
    id: ..., 
    isRead: ..., 
  };
  mutation.mutate(setTicketReadVars);
  // Variables can be defined inline as well.
  mutation.mutate({ id: ..., isRead: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(setTicketReadVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticket_update);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## SetTicketStatus
You can execute the `SetTicketStatus` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useSetTicketStatus(options?: useDataConnectMutationOptions<SetTicketStatusData, FirebaseError, SetTicketStatusVariables>): UseDataConnectMutationResult<SetTicketStatusData, SetTicketStatusVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useSetTicketStatus(dc: DataConnect, options?: useDataConnectMutationOptions<SetTicketStatusData, FirebaseError, SetTicketStatusVariables>): UseDataConnectMutationResult<SetTicketStatusData, SetTicketStatusVariables>;
```

### Variables
The `SetTicketStatus` Mutation requires an argument of type `SetTicketStatusVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface SetTicketStatusVariables {
  id: UUIDString;
  status: string;
}
```
### Return Type
Recall that calling the `SetTicketStatus` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `SetTicketStatus` Mutation is of type `SetTicketStatusData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface SetTicketStatusData {
  ticket_update?: Ticket_Key | null;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `SetTicketStatus`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, SetTicketStatusVariables } from '@dataconnect/generated';
import { useSetTicketStatus } from '@dataconnect/generated/react'

export default function SetTicketStatusComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useSetTicketStatus();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useSetTicketStatus(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useSetTicketStatus(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useSetTicketStatus(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useSetTicketStatus` Mutation requires an argument of type `SetTicketStatusVariables`:
  const setTicketStatusVars: SetTicketStatusVariables = {
    id: ..., 
    status: ..., 
  };
  mutation.mutate(setTicketStatusVars);
  // Variables can be defined inline as well.
  mutation.mutate({ id: ..., status: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(setTicketStatusVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticket_update);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## AddReply
You can execute the `AddReply` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useAddReply(options?: useDataConnectMutationOptions<AddReplyData, FirebaseError, AddReplyVariables>): UseDataConnectMutationResult<AddReplyData, AddReplyVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useAddReply(dc: DataConnect, options?: useDataConnectMutationOptions<AddReplyData, FirebaseError, AddReplyVariables>): UseDataConnectMutationResult<AddReplyData, AddReplyVariables>;
```

### Variables
The `AddReply` Mutation requires an argument of type `AddReplyVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface AddReplyVariables {
  ticketId: UUIDString;
  body: string;
  sentBy: string;
  gmailMessageId: string;
}
```
### Return Type
Recall that calling the `AddReply` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `AddReply` Mutation is of type `AddReplyData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface AddReplyData {
  ticketReply_insert: TicketReply_Key;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `AddReply`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, AddReplyVariables } from '@dataconnect/generated';
import { useAddReply } from '@dataconnect/generated/react'

export default function AddReplyComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useAddReply();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useAddReply(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useAddReply(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useAddReply(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useAddReply` Mutation requires an argument of type `AddReplyVariables`:
  const addReplyVars: AddReplyVariables = {
    ticketId: ..., 
    body: ..., 
    sentBy: ..., 
    gmailMessageId: ..., 
  };
  mutation.mutate(addReplyVars);
  // Variables can be defined inline as well.
  mutation.mutate({ ticketId: ..., body: ..., sentBy: ..., gmailMessageId: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(addReplyVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticketReply_insert);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## ArchiveTicket
You can execute the `ArchiveTicket` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useArchiveTicket(options?: useDataConnectMutationOptions<ArchiveTicketData, FirebaseError, ArchiveTicketVariables>): UseDataConnectMutationResult<ArchiveTicketData, ArchiveTicketVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useArchiveTicket(dc: DataConnect, options?: useDataConnectMutationOptions<ArchiveTicketData, FirebaseError, ArchiveTicketVariables>): UseDataConnectMutationResult<ArchiveTicketData, ArchiveTicketVariables>;
```

### Variables
The `ArchiveTicket` Mutation requires an argument of type `ArchiveTicketVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface ArchiveTicketVariables {
  id: UUIDString;
}
```
### Return Type
Recall that calling the `ArchiveTicket` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `ArchiveTicket` Mutation is of type `ArchiveTicketData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface ArchiveTicketData {
  ticket_update?: Ticket_Key | null;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `ArchiveTicket`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, ArchiveTicketVariables } from '@dataconnect/generated';
import { useArchiveTicket } from '@dataconnect/generated/react'

export default function ArchiveTicketComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useArchiveTicket();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useArchiveTicket(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useArchiveTicket(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useArchiveTicket(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useArchiveTicket` Mutation requires an argument of type `ArchiveTicketVariables`:
  const archiveTicketVars: ArchiveTicketVariables = {
    id: ..., 
  };
  mutation.mutate(archiveTicketVars);
  // Variables can be defined inline as well.
  mutation.mutate({ id: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(archiveTicketVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticket_update);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## DeleteChunksByPage
You can execute the `DeleteChunksByPage` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useDeleteChunksByPage(options?: useDataConnectMutationOptions<DeleteChunksByPageData, FirebaseError, DeleteChunksByPageVariables>): UseDataConnectMutationResult<DeleteChunksByPageData, DeleteChunksByPageVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useDeleteChunksByPage(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteChunksByPageData, FirebaseError, DeleteChunksByPageVariables>): UseDataConnectMutationResult<DeleteChunksByPageData, DeleteChunksByPageVariables>;
```

### Variables
The `DeleteChunksByPage` Mutation requires an argument of type `DeleteChunksByPageVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface DeleteChunksByPageVariables {
  notionPageId: string;
}
```
### Return Type
Recall that calling the `DeleteChunksByPage` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `DeleteChunksByPage` Mutation is of type `DeleteChunksByPageData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface DeleteChunksByPageData {
  kbChunk_deleteMany: number;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `DeleteChunksByPage`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, DeleteChunksByPageVariables } from '@dataconnect/generated';
import { useDeleteChunksByPage } from '@dataconnect/generated/react'

export default function DeleteChunksByPageComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useDeleteChunksByPage();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useDeleteChunksByPage(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useDeleteChunksByPage(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useDeleteChunksByPage(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useDeleteChunksByPage` Mutation requires an argument of type `DeleteChunksByPageVariables`:
  const deleteChunksByPageVars: DeleteChunksByPageVariables = {
    notionPageId: ..., 
  };
  mutation.mutate(deleteChunksByPageVars);
  // Variables can be defined inline as well.
  mutation.mutate({ notionPageId: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(deleteChunksByPageVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.kbChunk_deleteMany);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## InsertKbChunk
You can execute the `InsertKbChunk` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useInsertKbChunk(options?: useDataConnectMutationOptions<InsertKbChunkData, FirebaseError, InsertKbChunkVariables>): UseDataConnectMutationResult<InsertKbChunkData, InsertKbChunkVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useInsertKbChunk(dc: DataConnect, options?: useDataConnectMutationOptions<InsertKbChunkData, FirebaseError, InsertKbChunkVariables>): UseDataConnectMutationResult<InsertKbChunkData, InsertKbChunkVariables>;
```

### Variables
The `InsertKbChunk` Mutation requires an argument of type `InsertKbChunkVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface InsertKbChunkVariables {
  notionPageId: string;
  pageTitle: string;
  pageUrl: string;
  chunkIndex: number;
  content: string;
}
```
### Return Type
Recall that calling the `InsertKbChunk` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `InsertKbChunk` Mutation is of type `InsertKbChunkData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface InsertKbChunkData {
  kbChunk_insert: KbChunk_Key;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `InsertKbChunk`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, InsertKbChunkVariables } from '@dataconnect/generated';
import { useInsertKbChunk } from '@dataconnect/generated/react'

export default function InsertKbChunkComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useInsertKbChunk();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useInsertKbChunk(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useInsertKbChunk(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useInsertKbChunk(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useInsertKbChunk` Mutation requires an argument of type `InsertKbChunkVariables`:
  const insertKbChunkVars: InsertKbChunkVariables = {
    notionPageId: ..., 
    pageTitle: ..., 
    pageUrl: ..., 
    chunkIndex: ..., 
    content: ..., 
  };
  mutation.mutate(insertKbChunkVars);
  // Variables can be defined inline as well.
  mutation.mutate({ notionPageId: ..., pageTitle: ..., pageUrl: ..., chunkIndex: ..., content: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(insertKbChunkVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.kbChunk_insert);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## CreateDraft
You can execute the `CreateDraft` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useCreateDraft(options?: useDataConnectMutationOptions<CreateDraftData, FirebaseError, CreateDraftVariables>): UseDataConnectMutationResult<CreateDraftData, CreateDraftVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useCreateDraft(dc: DataConnect, options?: useDataConnectMutationOptions<CreateDraftData, FirebaseError, CreateDraftVariables>): UseDataConnectMutationResult<CreateDraftData, CreateDraftVariables>;
```

### Variables
The `CreateDraft` Mutation requires an argument of type `CreateDraftVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface CreateDraftVariables {
  ticketId: UUIDString;
  body: string;
  model: string;
  citationsJson: string;
}
```
### Return Type
Recall that calling the `CreateDraft` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `CreateDraft` Mutation is of type `CreateDraftData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface CreateDraftData {
  draft_insert: Draft_Key;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `CreateDraft`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, CreateDraftVariables } from '@dataconnect/generated';
import { useCreateDraft } from '@dataconnect/generated/react'

export default function CreateDraftComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useCreateDraft();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useCreateDraft(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useCreateDraft(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useCreateDraft(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useCreateDraft` Mutation requires an argument of type `CreateDraftVariables`:
  const createDraftVars: CreateDraftVariables = {
    ticketId: ..., 
    body: ..., 
    model: ..., 
    citationsJson: ..., 
  };
  mutation.mutate(createDraftVars);
  // Variables can be defined inline as well.
  mutation.mutate({ ticketId: ..., body: ..., model: ..., citationsJson: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(createDraftVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.draft_insert);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## SetDraftRequestedAt
You can execute the `SetDraftRequestedAt` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useSetDraftRequestedAt(options?: useDataConnectMutationOptions<SetDraftRequestedAtData, FirebaseError, SetDraftRequestedAtVariables>): UseDataConnectMutationResult<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useSetDraftRequestedAt(dc: DataConnect, options?: useDataConnectMutationOptions<SetDraftRequestedAtData, FirebaseError, SetDraftRequestedAtVariables>): UseDataConnectMutationResult<SetDraftRequestedAtData, SetDraftRequestedAtVariables>;
```

### Variables
The `SetDraftRequestedAt` Mutation requires an argument of type `SetDraftRequestedAtVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
export interface SetDraftRequestedAtVariables {
  id: UUIDString;
  draftRequestedAt?: TimestampString | null;
}
```
### Return Type
Recall that calling the `SetDraftRequestedAt` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `SetDraftRequestedAt` Mutation is of type `SetDraftRequestedAtData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface SetDraftRequestedAtData {
  ticket_update?: Ticket_Key | null;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `SetDraftRequestedAt`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, SetDraftRequestedAtVariables } from '@dataconnect/generated';
import { useSetDraftRequestedAt } from '@dataconnect/generated/react'

export default function SetDraftRequestedAtComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useSetDraftRequestedAt();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useSetDraftRequestedAt(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useSetDraftRequestedAt(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useSetDraftRequestedAt(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useSetDraftRequestedAt` Mutation requires an argument of type `SetDraftRequestedAtVariables`:
  const setDraftRequestedAtVars: SetDraftRequestedAtVariables = {
    id: ..., 
    draftRequestedAt: ..., // optional
  };
  mutation.mutate(setDraftRequestedAtVars);
  // Variables can be defined inline as well.
  mutation.mutate({ id: ..., draftRequestedAt: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(setDraftRequestedAtVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.ticket_update);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## InsertAgentSignature
You can execute the `InsertAgentSignature` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useInsertAgentSignature(options?: useDataConnectMutationOptions<InsertAgentSignatureData, FirebaseError, InsertAgentSignatureVariables>): UseDataConnectMutationResult<InsertAgentSignatureData, InsertAgentSignatureVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useInsertAgentSignature(dc: DataConnect, options?: useDataConnectMutationOptions<InsertAgentSignatureData, FirebaseError, InsertAgentSignatureVariables>): UseDataConnectMutationResult<InsertAgentSignatureData, InsertAgentSignatureVariables>;
```

### Variables
The `InsertAgentSignature` Mutation requires an argument of type `InsertAgentSignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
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
Recall that calling the `InsertAgentSignature` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `InsertAgentSignature` Mutation is of type `InsertAgentSignatureData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface InsertAgentSignatureData {
  agentSignature_insert: AgentSignature_Key;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `InsertAgentSignature`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, InsertAgentSignatureVariables } from '@dataconnect/generated';
import { useInsertAgentSignature } from '@dataconnect/generated/react'

export default function InsertAgentSignatureComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useInsertAgentSignature();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useInsertAgentSignature(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useInsertAgentSignature(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useInsertAgentSignature(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useInsertAgentSignature` Mutation requires an argument of type `InsertAgentSignatureVariables`:
  const insertAgentSignatureVars: InsertAgentSignatureVariables = {
    agentEmail: ..., 
    displayName: ..., 
    title: ..., // optional
    phone: ..., // optional
    contactEmail: ..., // optional
    bookMeetingUrl: ..., // optional
  };
  mutation.mutate(insertAgentSignatureVars);
  // Variables can be defined inline as well.
  mutation.mutate({ agentEmail: ..., displayName: ..., title: ..., phone: ..., contactEmail: ..., bookMeetingUrl: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(insertAgentSignatureVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.agentSignature_insert);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## UpdateAgentSignature
You can execute the `UpdateAgentSignature` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useUpdateAgentSignature(options?: useDataConnectMutationOptions<UpdateAgentSignatureData, FirebaseError, UpdateAgentSignatureVariables>): UseDataConnectMutationResult<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useUpdateAgentSignature(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateAgentSignatureData, FirebaseError, UpdateAgentSignatureVariables>): UseDataConnectMutationResult<UpdateAgentSignatureData, UpdateAgentSignatureVariables>;
```

### Variables
The `UpdateAgentSignature` Mutation requires an argument of type `UpdateAgentSignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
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
Recall that calling the `UpdateAgentSignature` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `UpdateAgentSignature` Mutation is of type `UpdateAgentSignatureData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface UpdateAgentSignatureData {
  agentSignature_update?: AgentSignature_Key | null;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `UpdateAgentSignature`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, UpdateAgentSignatureVariables } from '@dataconnect/generated';
import { useUpdateAgentSignature } from '@dataconnect/generated/react'

export default function UpdateAgentSignatureComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useUpdateAgentSignature();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useUpdateAgentSignature(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useUpdateAgentSignature(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useUpdateAgentSignature(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useUpdateAgentSignature` Mutation requires an argument of type `UpdateAgentSignatureVariables`:
  const updateAgentSignatureVars: UpdateAgentSignatureVariables = {
    id: ..., 
    displayName: ..., 
    title: ..., // optional
    phone: ..., // optional
    contactEmail: ..., // optional
    bookMeetingUrl: ..., // optional
  };
  mutation.mutate(updateAgentSignatureVars);
  // Variables can be defined inline as well.
  mutation.mutate({ id: ..., displayName: ..., title: ..., phone: ..., contactEmail: ..., bookMeetingUrl: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(updateAgentSignatureVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.agentSignature_update);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## InsertCompanySignature
You can execute the `InsertCompanySignature` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useInsertCompanySignature(options?: useDataConnectMutationOptions<InsertCompanySignatureData, FirebaseError, InsertCompanySignatureVariables | void>): UseDataConnectMutationResult<InsertCompanySignatureData, InsertCompanySignatureVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useInsertCompanySignature(dc: DataConnect, options?: useDataConnectMutationOptions<InsertCompanySignatureData, FirebaseError, InsertCompanySignatureVariables | void>): UseDataConnectMutationResult<InsertCompanySignatureData, InsertCompanySignatureVariables>;
```

### Variables
The `InsertCompanySignature` Mutation has an optional argument of type `InsertCompanySignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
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
Recall that calling the `InsertCompanySignature` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `InsertCompanySignature` Mutation is of type `InsertCompanySignatureData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface InsertCompanySignatureData {
  companySignature_insert: CompanySignature_Key;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `InsertCompanySignature`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, InsertCompanySignatureVariables } from '@dataconnect/generated';
import { useInsertCompanySignature } from '@dataconnect/generated/react'

export default function InsertCompanySignatureComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useInsertCompanySignature();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useInsertCompanySignature(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useInsertCompanySignature(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useInsertCompanySignature(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useInsertCompanySignature` Mutation has an optional argument of type `InsertCompanySignatureVariables`:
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
  mutation.mutate(insertCompanySignatureVars);
  // Variables can be defined inline as well.
  mutation.mutate({ greeting: ..., logoBase64: ..., logoMimeType: ..., logoWidth: ..., bannerBase64: ..., bannerMimeType: ..., bannerSize: ..., companyName: ..., website: ..., legalName: ..., detailsJson: ..., tagline: ..., disclaimer: ..., });
  // Since all variables are optional for this Mutation, you can omit the `InsertCompanySignatureVariables` argument.
  mutation.mutate();

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  // Since all variables are optional for this Mutation, you can provide options without providing any variables.
  // To do so, you must pass `undefined` where you would normally pass the variables.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(insertCompanySignatureVars /** or undefined */, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.companySignature_insert);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

## UpdateCompanySignature
You can execute the `UpdateCompanySignature` Mutation using the `UseMutationResult` object returned by the following Mutation hook function (which is defined in [dataconnect-generated/react/index.d.ts](./index.d.ts)):
```javascript
useUpdateCompanySignature(options?: useDataConnectMutationOptions<UpdateCompanySignatureData, FirebaseError, UpdateCompanySignatureVariables>): UseDataConnectMutationResult<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
```
You can also pass in a `DataConnect` instance to the Mutation hook function.
```javascript
useUpdateCompanySignature(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateCompanySignatureData, FirebaseError, UpdateCompanySignatureVariables>): UseDataConnectMutationResult<UpdateCompanySignatureData, UpdateCompanySignatureVariables>;
```

### Variables
The `UpdateCompanySignature` Mutation requires an argument of type `UpdateCompanySignatureVariables`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:

```javascript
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
Recall that calling the `UpdateCompanySignature` Mutation hook function returns a `UseMutationResult` object. This object holds the state of your Mutation, including whether the Mutation is loading, has completed, or has succeeded/failed, among other things.

To check the status of a Mutation, use the `UseMutationResult.status` field. You can also check for pending / success / error status using the `UseMutationResult.isPending`, `UseMutationResult.isSuccess`, and `UseMutationResult.isError` fields.

To execute the Mutation, call `UseMutationResult.mutate()`. This function executes the Mutation, but does not return the data from the Mutation.

To access the data returned by a Mutation, use the `UseMutationResult.data` field. The data for the `UpdateCompanySignature` Mutation is of type `UpdateCompanySignatureData`, which is defined in [dataconnect-generated/index.d.ts](../index.d.ts). It has the following fields:
```javascript
export interface UpdateCompanySignatureData {
  companySignature_update?: CompanySignature_Key | null;
}
```

To learn more about the `UseMutationResult` object, see the [TanStack React Query documentation](https://tanstack.com/query/v5/docs/framework/react/reference/useMutation).

### Using `UpdateCompanySignature`'s Mutation hook function

```javascript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, UpdateCompanySignatureVariables } from '@dataconnect/generated';
import { useUpdateCompanySignature } from '@dataconnect/generated/react'

export default function UpdateCompanySignatureComponent() {
  // Call the Mutation hook function to get a `UseMutationResult` object which holds the state of your Mutation.
  const mutation = useUpdateCompanySignature();

  // You can also pass in a `DataConnect` instance to the Mutation hook function.
  const dataConnect = getDataConnect(connectorConfig);
  const mutation = useUpdateCompanySignature(dataConnect);

  // You can also pass in a `useDataConnectMutationOptions` object to the Mutation hook function.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useUpdateCompanySignature(options);

  // You can also pass both a `DataConnect` instance and a `useDataConnectMutationOptions` object.
  const dataConnect = getDataConnect(connectorConfig);
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  const mutation = useUpdateCompanySignature(dataConnect, options);

  // After calling the Mutation hook function, you must call `UseMutationResult.mutate()` to execute the Mutation.
  // The `useUpdateCompanySignature` Mutation requires an argument of type `UpdateCompanySignatureVariables`:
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
  mutation.mutate(updateCompanySignatureVars);
  // Variables can be defined inline as well.
  mutation.mutate({ id: ..., greeting: ..., logoBase64: ..., logoMimeType: ..., logoWidth: ..., bannerBase64: ..., bannerMimeType: ..., bannerSize: ..., companyName: ..., website: ..., legalName: ..., detailsJson: ..., tagline: ..., disclaimer: ..., });

  // You can also pass in a `useDataConnectMutationOptions` object to `UseMutationResult.mutate()`.
  const options = {
    onSuccess: () => { console.log('Mutation succeeded!'); }
  };
  mutation.mutate(updateCompanySignatureVars, options);

  // Then, you can render your component dynamically based on the status of the Mutation.
  if (mutation.isPending) {
    return <div>Loading...</div>;
  }

  if (mutation.isError) {
    return <div>Error: {mutation.error.message}</div>;
  }

  // If the Mutation is successful, you can access the data returned using the `UseMutationResult.data` field.
  if (mutation.isSuccess) {
    console.log(mutation.data.companySignature_update);
  }
  return <div>Mutation execution {mutation.isSuccess ? 'successful' : 'failed'}!</div>;
}
```

