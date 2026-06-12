# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useCreateTicket, useUpdateClassification, useClaimTicket, useCreateReplyAndResolve, useSetTicketRead, useSetTicketStatus, useAddReply, useArchiveTicket, useDeleteChunksByPage, useInsertKbChunk } from '@dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useCreateTicket(createTicketVars);

const { data, isPending, isSuccess, isError, error } = useUpdateClassification(updateClassificationVars);

const { data, isPending, isSuccess, isError, error } = useClaimTicket(claimTicketVars);

const { data, isPending, isSuccess, isError, error } = useCreateReplyAndResolve(createReplyAndResolveVars);

const { data, isPending, isSuccess, isError, error } = useSetTicketRead(setTicketReadVars);

const { data, isPending, isSuccess, isError, error } = useSetTicketStatus(setTicketStatusVars);

const { data, isPending, isSuccess, isError, error } = useAddReply(addReplyVars);

const { data, isPending, isSuccess, isError, error } = useArchiveTicket(archiveTicketVars);

const { data, isPending, isSuccess, isError, error } = useDeleteChunksByPage(deleteChunksByPageVars);

const { data, isPending, isSuccess, isError, error } = useInsertKbChunk(insertKbChunkVars);

```

Here's an example from a different generated SDK:

```ts
import { useListAllMovies } from '@dataconnect/generated/react';

function MyComponent() {
  const { isLoading, data, error } = useListAllMovies();
  if(isLoading) {
    return <div>Loading...</div>
  }
  if(error) {
    return <div> An Error Occurred: {error} </div>
  }
}

// App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyComponent from './my-component';

function App() {
  const queryClient = new QueryClient();
  return <QueryClientProvider client={queryClient}>
    <MyComponent />
  </QueryClientProvider>
}
```



## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createTicket, updateClassification, claimTicket, createReplyAndResolve, setTicketRead, setTicketStatus, addReply, archiveTicket, deleteChunksByPage, insertKbChunk } from '@dataconnect/generated';


// Operation CreateTicket:  For variables, look at type CreateTicketVars in ../index.d.ts
const { data } = await CreateTicket(dataConnect, createTicketVars);

// Operation UpdateClassification:  For variables, look at type UpdateClassificationVars in ../index.d.ts
const { data } = await UpdateClassification(dataConnect, updateClassificationVars);

// Operation ClaimTicket:  For variables, look at type ClaimTicketVars in ../index.d.ts
const { data } = await ClaimTicket(dataConnect, claimTicketVars);

// Operation CreateReplyAndResolve:  For variables, look at type CreateReplyAndResolveVars in ../index.d.ts
const { data } = await CreateReplyAndResolve(dataConnect, createReplyAndResolveVars);

// Operation SetTicketRead:  For variables, look at type SetTicketReadVars in ../index.d.ts
const { data } = await SetTicketRead(dataConnect, setTicketReadVars);

// Operation SetTicketStatus:  For variables, look at type SetTicketStatusVars in ../index.d.ts
const { data } = await SetTicketStatus(dataConnect, setTicketStatusVars);

// Operation AddReply:  For variables, look at type AddReplyVars in ../index.d.ts
const { data } = await AddReply(dataConnect, addReplyVars);

// Operation ArchiveTicket:  For variables, look at type ArchiveTicketVars in ../index.d.ts
const { data } = await ArchiveTicket(dataConnect, archiveTicketVars);

// Operation DeleteChunksByPage:  For variables, look at type DeleteChunksByPageVars in ../index.d.ts
const { data } = await DeleteChunksByPage(dataConnect, deleteChunksByPageVars);

// Operation InsertKbChunk:  For variables, look at type InsertKbChunkVars in ../index.d.ts
const { data } = await InsertKbChunk(dataConnect, insertKbChunkVars);


```