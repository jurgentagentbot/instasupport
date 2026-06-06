# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `default`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `React README`, you can find it at [`dataconnect-generated/react/README.md`](./react/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListTicketsByQueue*](#listticketsbyqueue)
  - [*GetTicket*](#getticket)
  - [*GetTicketByMessageId*](#getticketbymessageid)
- [**Mutations**](#mutations)
  - [*CreateTicket*](#createticket)
  - [*UpdateClassification*](#updateclassification)
  - [*ClaimTicket*](#claimticket)
  - [*CreateDraft*](#createdraft)
  - [*CreateReplyAndResolve*](#createreplyandresolve)
  - [*ArchiveTicket*](#archiveticket)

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

## ListTicketsByQueue
You can execute the `ListTicketsByQueue` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listTicketsByQueue(vars: ListTicketsByQueueVariables, options?: ExecuteQueryOptions): QueryPromise<ListTicketsByQueueData, ListTicketsByQueueVariables>;

interface ListTicketsByQueueRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListTicketsByQueueVariables): QueryRef<ListTicketsByQueueData, ListTicketsByQueueVariables>;
}
export const listTicketsByQueueRef: ListTicketsByQueueRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listTicketsByQueue(dc: DataConnect, vars: ListTicketsByQueueVariables, options?: ExecuteQueryOptions): QueryPromise<ListTicketsByQueueData, ListTicketsByQueueVariables>;

interface ListTicketsByQueueRef {
  ...
  (dc: DataConnect, vars: ListTicketsByQueueVariables): QueryRef<ListTicketsByQueueData, ListTicketsByQueueVariables>;
}
export const listTicketsByQueueRef: ListTicketsByQueueRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listTicketsByQueueRef:
```typescript
const name = listTicketsByQueueRef.operationName;
console.log(name);
```

### Variables
The `ListTicketsByQueue` query requires an argument of type `ListTicketsByQueueVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListTicketsByQueueVariables {
  classification: string;
  statuses: string[];
}
```
### Return Type
Recall that executing the `ListTicketsByQueue` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListTicketsByQueueData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListTicketsByQueue`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listTicketsByQueue, ListTicketsByQueueVariables } from '@dataconnect/generated';

// The `ListTicketsByQueue` query requires an argument of type `ListTicketsByQueueVariables`:
const listTicketsByQueueVars: ListTicketsByQueueVariables = {
  classification: ..., 
  statuses: ..., 
};

// Call the `listTicketsByQueue()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listTicketsByQueue(listTicketsByQueueVars);
// Variables can be defined inline as well.
const { data } = await listTicketsByQueue({ classification: ..., statuses: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listTicketsByQueue(dataConnect, listTicketsByQueueVars);

console.log(data.tickets);

// Or, you can use the `Promise` API.
listTicketsByQueue(listTicketsByQueueVars).then((response) => {
  const data = response.data;
  console.log(data.tickets);
});
```

### Using `ListTicketsByQueue`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listTicketsByQueueRef, ListTicketsByQueueVariables } from '@dataconnect/generated';

// The `ListTicketsByQueue` query requires an argument of type `ListTicketsByQueueVariables`:
const listTicketsByQueueVars: ListTicketsByQueueVariables = {
  classification: ..., 
  statuses: ..., 
};

// Call the `listTicketsByQueueRef()` function to get a reference to the query.
const ref = listTicketsByQueueRef(listTicketsByQueueVars);
// Variables can be defined inline as well.
const ref = listTicketsByQueueRef({ classification: ..., statuses: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listTicketsByQueueRef(dataConnect, listTicketsByQueueVars);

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

## GetTicketByMessageId
You can execute the `GetTicketByMessageId` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getTicketByMessageId(vars: GetTicketByMessageIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;

interface GetTicketByMessageIdRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetTicketByMessageIdVariables): QueryRef<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;
}
export const getTicketByMessageIdRef: GetTicketByMessageIdRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getTicketByMessageId(dc: DataConnect, vars: GetTicketByMessageIdVariables, options?: ExecuteQueryOptions): QueryPromise<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;

interface GetTicketByMessageIdRef {
  ...
  (dc: DataConnect, vars: GetTicketByMessageIdVariables): QueryRef<GetTicketByMessageIdData, GetTicketByMessageIdVariables>;
}
export const getTicketByMessageIdRef: GetTicketByMessageIdRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getTicketByMessageIdRef:
```typescript
const name = getTicketByMessageIdRef.operationName;
console.log(name);
```

### Variables
The `GetTicketByMessageId` query requires an argument of type `GetTicketByMessageIdVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetTicketByMessageIdVariables {
  gmailMessageId: string;
}
```
### Return Type
Recall that executing the `GetTicketByMessageId` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetTicketByMessageIdData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetTicketByMessageIdData {
  tickets: ({
    id: UUIDString;
  } & Ticket_Key)[];
}
```
### Using `GetTicketByMessageId`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getTicketByMessageId, GetTicketByMessageIdVariables } from '@dataconnect/generated';

// The `GetTicketByMessageId` query requires an argument of type `GetTicketByMessageIdVariables`:
const getTicketByMessageIdVars: GetTicketByMessageIdVariables = {
  gmailMessageId: ..., 
};

// Call the `getTicketByMessageId()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getTicketByMessageId(getTicketByMessageIdVars);
// Variables can be defined inline as well.
const { data } = await getTicketByMessageId({ gmailMessageId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getTicketByMessageId(dataConnect, getTicketByMessageIdVars);

console.log(data.tickets);

// Or, you can use the `Promise` API.
getTicketByMessageId(getTicketByMessageIdVars).then((response) => {
  const data = response.data;
  console.log(data.tickets);
});
```

### Using `GetTicketByMessageId`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getTicketByMessageIdRef, GetTicketByMessageIdVariables } from '@dataconnect/generated';

// The `GetTicketByMessageId` query requires an argument of type `GetTicketByMessageIdVariables`:
const getTicketByMessageIdVars: GetTicketByMessageIdVariables = {
  gmailMessageId: ..., 
};

// Call the `getTicketByMessageIdRef()` function to get a reference to the query.
const ref = getTicketByMessageIdRef(getTicketByMessageIdVars);
// Variables can be defined inline as well.
const ref = getTicketByMessageIdRef({ gmailMessageId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getTicketByMessageIdRef(dataConnect, getTicketByMessageIdVars);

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
};

// Call the `updateClassification()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateClassification(updateClassificationVars);
// Variables can be defined inline as well.
const { data } = await updateClassification({ id: ..., classification: ..., classificationConfidence: ..., });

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
};

// Call the `updateClassificationRef()` function to get a reference to the mutation.
const ref = updateClassificationRef(updateClassificationVars);
// Variables can be defined inline as well.
const ref = updateClassificationRef({ id: ..., classification: ..., classificationConfidence: ..., });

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
  draftBody: string;
  sourceNotionPages?: string | null;
  modelUsed: string;
}
```
### Return Type
Recall that executing the `CreateDraft` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateDraftData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateDraftData {
  ticketDraft_insert: TicketDraft_Key;
}
```
### Using `CreateDraft`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createDraft, CreateDraftVariables } from '@dataconnect/generated';

// The `CreateDraft` mutation requires an argument of type `CreateDraftVariables`:
const createDraftVars: CreateDraftVariables = {
  ticketId: ..., 
  draftBody: ..., 
  sourceNotionPages: ..., // optional
  modelUsed: ..., 
};

// Call the `createDraft()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createDraft(createDraftVars);
// Variables can be defined inline as well.
const { data } = await createDraft({ ticketId: ..., draftBody: ..., sourceNotionPages: ..., modelUsed: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createDraft(dataConnect, createDraftVars);

console.log(data.ticketDraft_insert);

// Or, you can use the `Promise` API.
createDraft(createDraftVars).then((response) => {
  const data = response.data;
  console.log(data.ticketDraft_insert);
});
```

### Using `CreateDraft`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createDraftRef, CreateDraftVariables } from '@dataconnect/generated';

// The `CreateDraft` mutation requires an argument of type `CreateDraftVariables`:
const createDraftVars: CreateDraftVariables = {
  ticketId: ..., 
  draftBody: ..., 
  sourceNotionPages: ..., // optional
  modelUsed: ..., 
};

// Call the `createDraftRef()` function to get a reference to the mutation.
const ref = createDraftRef(createDraftVars);
// Variables can be defined inline as well.
const ref = createDraftRef({ ticketId: ..., draftBody: ..., sourceNotionPages: ..., modelUsed: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createDraftRef(dataConnect, createDraftVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.ticketDraft_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.ticketDraft_insert);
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

