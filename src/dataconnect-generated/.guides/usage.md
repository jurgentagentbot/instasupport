# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useListTickets, useGetTicket, useGetTicketByThreadId, useSearchKbChunks, useGetKbPagesByIds, useListKbPageIds, useGetAgentSignature, useGetCompanySignature, useCreateTicket, useUpdateClassification } from '@dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useListTickets();

const { data, isPending, isSuccess, isError, error } = useGetTicket(getTicketVars);

const { data, isPending, isSuccess, isError, error } = useGetTicketByThreadId(getTicketByThreadIdVars);

const { data, isPending, isSuccess, isError, error } = useSearchKbChunks(searchKbChunksVars);

const { data, isPending, isSuccess, isError, error } = useGetKbPagesByIds(getKbPagesByIdsVars);

const { data, isPending, isSuccess, isError, error } = useListKbPageIds(listKbPageIdsVars);

const { data, isPending, isSuccess, isError, error } = useGetAgentSignature(getAgentSignatureVars);

const { data, isPending, isSuccess, isError, error } = useGetCompanySignature();

const { data, isPending, isSuccess, isError, error } = useCreateTicket(createTicketVars);

const { data, isPending, isSuccess, isError, error } = useUpdateClassification(updateClassificationVars);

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
import { listTickets, getTicket, getTicketByThreadId, searchKbChunks, getKbPagesByIds, listKbPageIds, getAgentSignature, getCompanySignature, createTicket, updateClassification } from '@dataconnect/generated';


// Operation ListTickets: 
const { data } = await ListTickets(dataConnect);

// Operation GetTicket:  For variables, look at type GetTicketVars in ../index.d.ts
const { data } = await GetTicket(dataConnect, getTicketVars);

// Operation GetTicketByThreadId:  For variables, look at type GetTicketByThreadIdVars in ../index.d.ts
const { data } = await GetTicketByThreadId(dataConnect, getTicketByThreadIdVars);

// Operation SearchKbChunks:  For variables, look at type SearchKbChunksVars in ../index.d.ts
const { data } = await SearchKbChunks(dataConnect, searchKbChunksVars);

// Operation GetKbPagesByIds:  For variables, look at type GetKbPagesByIdsVars in ../index.d.ts
const { data } = await GetKbPagesByIds(dataConnect, getKbPagesByIdsVars);

// Operation ListKbPageIds:  For variables, look at type ListKbPageIdsVars in ../index.d.ts
const { data } = await ListKbPageIds(dataConnect, listKbPageIdsVars);

// Operation GetAgentSignature:  For variables, look at type GetAgentSignatureVars in ../index.d.ts
const { data } = await GetAgentSignature(dataConnect, getAgentSignatureVars);

// Operation GetCompanySignature: 
const { data } = await GetCompanySignature(dataConnect);

// Operation CreateTicket:  For variables, look at type CreateTicketVars in ../index.d.ts
const { data } = await CreateTicket(dataConnect, createTicketVars);

// Operation UpdateClassification:  For variables, look at type UpdateClassificationVars in ../index.d.ts
const { data } = await UpdateClassification(dataConnect, updateClassificationVars);


```