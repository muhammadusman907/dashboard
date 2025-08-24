import {
  ColumnDef,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { useState } from 'react'
import { ScrollArea, ScrollBar } from '../scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../table'
import { ChevronsUpDown } from 'lucide-react'
import TableSkeleton from './../loader/table-loader'
import CardSkeleton from '../loader/card-loader'

interface DynamicDataTableProps<T> {
  data: T[]
  columns: ColumnDef<T>[]
  loading: boolean
  error: boolean
  filters: {
    rows?: number
    first?: number
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }
  rowSelection?: Record<string, boolean>
  onRowSelectionChange?: (selection: Record<string, boolean>) => void
  isCard: boolean
  onFiltersChange?: (filters: any) => void
}

export const DynamicDataTable = <T,>({
  data,
  columns,
  loading,
  error,
  filters,
  isCard,
  rowSelection,
  onRowSelectionChange,
  onFiltersChange,
}: DynamicDataTableProps<T>) => {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

  const handleSort = (columnId: string) => {
    let newSortField: string | undefined
    let newSortOrder: 'asc' | 'desc' | undefined

    if (filters.sortBy === columnId) {
      if (filters.sortOrder === 'asc') {
        newSortOrder = 'desc'
        newSortField = columnId
      } else {
        newSortOrder = 'asc'
        newSortField = columnId
      }
    } else {
      newSortOrder = 'asc'
      newSortField = columnId
    }

    // Reset pagination fields if present
    const updatedFilters = {
      ...filters,
      sortBy: newSortField,
      sortOrder: newSortOrder,
    }

    if ('start' in updatedFilters) updatedFilters.start = 0
    if ('page' in updatedFilters) updatedFilters.page = 0
    if ('first' in updatedFilters) updatedFilters.first = 0

    onFiltersChange?.(updatedFilters)
  }
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: onRowSelectionChange
      ? (updater) => {
          const currentState = table.getState().rowSelection
          const newValue =
            typeof updater === 'function' ? updater(currentState) : updater
          onRowSelectionChange(newValue)
        }
      : undefined,
    state: {
      columnVisibility,
      rowSelection,
      pagination: {
        pageSize: filters.rows ?? filters.first ?? 100,
        pageIndex: 0,
      },
    },
  })

  if (loading)
    return isCard ? (
      <>
        <div className="sm:block md:hidden">
          <CardSkeleton />
        </div>
        <div className="sm:hidden md:block">
          <TableSkeleton />
        </div>
      </>
    ) : (
      <TableSkeleton />
    )

  return (
    <div className="w-full">
      {/* Desktop View */}
      <div className={`${isCard ? 'xs:hidden md:block' : 'block'}`}>
        <ScrollArea className="w-full">
          <ScrollBar orientation="horizontal" />
          <Table className="w-full xs:max-h-[90vh] lg:max-h-[50vh] xl:max-h-[60vh] 2xl:max-h-[65vh] overflow-y-auto scrollbar-thin rounded-md pe-1 xs:overflow-x-scroll">
            <TableHeader className="border-b border-black bg-gray-100 ">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className={`bg-gray-100 text-nowrap font-semibold h-10 ${
                        header.column.getCanSort() ? 'cursor-pointer' : ''
                      } ${
                        header.id === 'actions'
                          ? 'text-right pr-4'
                          : 'text-left px-2'
                      }`}
                      onClick={() => {
                        if (header.column.getCanSort()) {
                          handleSort(header.column.id)
                        }
                      }}
                    >
                      <div className="flex items-center gap-1">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                        {header.column.getCanSort() && (
                          <span className="ml-1">
                            {filters.sortBy === header.column.id ? (
                              filters.sortOrder === 'asc' ? (
                                <i className="fa-solid fa-arrow-up-wide-short"></i>
                              ) : (
                                <i className="fa-solid fa-arrow-down-wide-short"></i>
                              )
                            ) : (
                              <ChevronsUpDown className="h-4 w-4" />
                            )}
                          </span>
                        )}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {error || data?.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="text-center h-10"
                  >
                    No data found!
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="h-10 py-2">
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="h-14">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
    </div>
  )
}
