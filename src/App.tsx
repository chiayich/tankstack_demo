import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'

const queryClient = new QueryClient()

interface User {
  id: number
  name: string
  email: string
  username: string
}

function UserProfile() {
  const { data, error, isLoading, refetch } = useQuery<User>({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await fetch('https://jsonplaceholder.typicode.com/users/1')
      if (!response.ok) {
        throw new Error('Failed to fetch user')
      }
      return response.json()
    },
  })

  if (isLoading) {
    return <div className="loading">Loading user data...</div>
  }

  if (error) {
    return <div className="error">Error: {error.message}</div>
  }

  return (
    <div className="card">
      <div className="user-info">
        <h2>{data?.name}</h2>
        <p><strong>Username:</strong> {data?.username}</p>
        <p><strong>Email:</strong> {data?.email}</p>
        <p><strong>ID:</strong> {data?.id}</p>
      </div>
      <button onClick={() => refetch()}>Refresh User Data</button>
    </div>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="container">
        <h1>TanStack Query Demo</h1>
        <p>A simple demonstration of TanStack Query (React Query) data fetching</p>
        <UserProfile />
      </div>
    </QueryClientProvider>
  )
}

export default App
