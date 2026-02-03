import { useQuery } from '@tanstack/react-query'
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import { useState } from 'react'

interface User {
  id: number
  name: string
  email: string
  phone: string
  website: string
  company: {
    name: string
  }
}

// Mock data for demonstration
const mockUsers: User[] = [
  {
    id: 1,
    name: 'Leanne Graham',
    email: 'leanne@example.com',
    phone: '1-770-736-8031',
    website: 'hildegard.org',
    company: { name: 'Romaguera-Crona' }
  },
  {
    id: 2,
    name: 'Ervin Howell',
    email: 'ervin@example.com',
    phone: '010-692-6593',
    website: 'anastasia.net',
    company: { name: 'Deckow-Crist' }
  },
  {
    id: 3,
    name: 'Clementine Bauch',
    email: 'clementine@example.com',
    phone: '1-463-123-4447',
    website: 'ramiro.info',
    company: { name: 'Romaguera-Jacobson' }
  },
  {
    id: 4,
    name: 'Patricia Lebsack',
    email: 'patricia@example.com',
    phone: '493-170-9623',
    website: 'kale.biz',
    company: { name: 'Robel-Corkery' }
  },
  {
    id: 5,
    name: 'Chelsey Dietrich',
    email: 'chelsey@example.com',
    phone: '(254)954-1289',
    website: 'demarco.info',
    company: { name: 'Keebler LLC' }
  },
  {
    id: 6,
    name: 'Mrs. Dennis Schulist',
    email: 'dennis@example.com',
    phone: '1-477-935-8478',
    website: 'ola.org',
    company: { name: 'Considine-Lockman' }
  },
  {
    id: 7,
    name: 'Kurtis Weissnat',
    email: 'kurtis@example.com',
    phone: '210.067.6132',
    website: 'elvis.io',
    company: { name: 'Johns Group' }
  },
  {
    id: 8,
    name: 'Nicholas Runolfsdottir V',
    email: 'nicholas@example.com',
    phone: '586.493.6943',
    website: 'jacynthe.com',
    company: { name: 'Abernathy Group' }
  },
  {
    id: 9,
    name: 'Glenna Reichert',
    email: 'glenna@example.com',
    phone: '(775)976-6794',
    website: 'conrad.com',
    company: { name: 'Yost and Sons' }
  },
  {
    id: 10,
    name: 'Clementina DuBuque',
    email: 'clementina@example.com',
    phone: '024-648-3804',
    website: 'ambrose.net',
    company: { name: 'Hoeger LLC' }
  }
]

// Fetch users from JSONPlaceholder API or use mock data
const fetchUsers = async (): Promise<User[]> => {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/users')
    if (!response.ok) {
      throw new Error('Failed to fetch users')
    }
    return response.json()
  } catch (error) {
    // Return mock data if API fails
    console.log('Using mock data due to API error:', error)
    return mockUsers
  }
}

function App() {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  // Use TanStack Query to fetch data
  const { data: users = [], isLoading, error } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: fetchUsers,
  })

  // Define table columns
  const columns: ColumnDef<User>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      size: 60,
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'website',
      header: 'Website',
      cell: (info) => (
        <a 
          href={`http://${info.getValue()}`} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 underline"
        >
          {info.getValue() as string}
        </a>
      ),
    },
    {
      accessorKey: 'company.name',
      header: 'Company',
      cell: (info) => info.getValue(),
    },
  ]

  // Create table instance
  const table = useReactTable({
    data: users,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: {
      pagination: {
        pageSize: 5,
      },
    },
  })

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          Error: {error.message}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            TanStack Demo
          </h1>
          <p className="text-gray-600">
            Showcasing TanStack Query for data fetching and TanStack Table for data display
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              {/* Search */}
              <div className="mb-6">
                <input
                  type="text"
                  value={globalFilter ?? ''}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  placeholder="Search all columns..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <th
                            key={header.id}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            <div className="flex items-center space-x-1">
                              <span>
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                              </span>
                              <span>
                                {{
                                  asc: ' 🔼',
                                  desc: ' 🔽',
                                }[header.column.getIsSorted() as string] ?? null}
                              </span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {table.getRowModel().rows.map((row) => (
                      <tr key={row.id} className="hover:bg-gray-50">
                        {row.getVisibleCells().map((cell) => (
                          <td
                            key={cell.id}
                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => table.setPageIndex(0)}
                    disabled={!table.getCanPreviousPage()}
                    className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    {'<<'}
                  </button>
                  <button
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                    className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    {'<'}
                  </button>
                  <button
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                    className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    {'>'}
                  </button>
                  <button
                    onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                    disabled={!table.getCanNextPage()}
                    className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    {'>>'}
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-700">
                    Page{' '}
                    <strong>
                      {table.getState().pagination.pageIndex + 1} of{' '}
                      {table.getPageCount()}
                    </strong>
                  </span>
                  <span className="text-sm text-gray-700">
                    | Go to page:
                  </span>
                  <input
                    type="number"
                    defaultValue={table.getState().pagination.pageIndex + 1}
                    onChange={(e) => {
                      const page = e.target.value ? Number(e.target.value) - 1 : 0
                      table.setPageIndex(page)
                    }}
                    className="w-16 px-2 py-1 border border-gray-300 rounded-md"
                  />
                  <select
                    value={table.getState().pagination.pageSize}
                    onChange={(e) => {
                      table.setPageSize(Number(e.target.value))
                    }}
                    className="px-2 py-1 border border-gray-300 rounded-md"
                  >
                    {[5, 10, 20].map((pageSize) => (
                      <option key={pageSize} value={pageSize}>
                        Show {pageSize}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Stats */}
              <div className="mt-4 text-sm text-gray-600">
                Showing {table.getRowModel().rows.length} of {users.length} users
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-600">
          <p className="mb-2">Built with:</p>
          <div className="flex justify-center space-x-4">
            <span className="font-semibold">TanStack Query</span>
            <span>•</span>
            <span className="font-semibold">TanStack Table</span>
            <span>•</span>
            <span className="font-semibold">React</span>
            <span>•</span>
            <span className="font-semibold">Tailwind CSS</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
