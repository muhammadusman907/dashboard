import React, { useEffect, useState } from 'react'
import {
  ColumnDef,
  // ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'

import {
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from '@radix-ui/react-icons'
import { ChevronLeftIcon, ChevronRightIcon } from '@radix-ui/react-icons'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'

import { Button } from '../../ui/button'
import { ScrollArea, ScrollBar } from '../../ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../ui/table'
import { customTruncateHandler } from '../../utils/helper'
import { useMyCoursesQuery } from '../../../app/services/courses'
import { useAppSelector } from '../../../app/hooks'
import { Input } from '../../ui/input'
import { RootState } from '../../../app/store'
import PaginationSelect from '../pagination/pagination-select'
import { toast } from '../../ui/use-toast'

export type Resources = {
  id: number
  name: string
  completion: number
  status: string
  wallet_address: string
  profile_pic: string
  quantity: number
  Role: any

  is_completed: boolean
  start_time: Date
}

const initialFilters: any = {
  first: 0,
  rows: 10,
}
type courseDataTableType = {
  type?: string
  disable?: boolean
}

export default function CourseDataTable(props: courseDataTableType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState<any>(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  // APi
  const { currentData, refetch, isLoading, isError }: any = useMyCoursesQuery(
    new URLSearchParams({
      ...filters,
      user_id: loginValue?.id?.toString(),
      created_by: loginValue?.created_by?.toString(),
    }).toString(),
    {
      refetchOnMountOrArgChange: true,
    }
  )
  const customerData = React.useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? currentData?.response?.data
      : []
  }, [currentData?.response])

  const customerCount = React.useMemo(() => {
    return Array.isArray(currentData?.response?.count)
      ? +currentData?.response?.count[0]?.course_count
      : 0
  }, [currentData?.response])

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'name',
      header: 'Course Name',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {customTruncateHandler(row?.original?.name, 40)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">{row?.original?.name}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </>
        )
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(row?.original?.title)}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.title}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      accessorKey: 'traning_time',
      header: 'Traning Time',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(row?.original?.hours)}&nbsp; hours
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.hours}&nbsp; hours
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },

    {
      accessorKey: 'Seats Purchase',
      header: 'Seats Purchase',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.quantity}
          </div>
        )
      },
    },
    {
      accessorKey: 'User Assigned',
      header: 'User Assigned',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.total_count}
          </div>
        )
      },
    },
    {
      accessorKey: 'Course Inprogress',
      header: 'Course Inprogress',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.total_progress}
          </div>
        )
      },
    },
    {
      accessorKey: 'Course Completed',
      header: 'Course Completed',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.total_completed}
          </div>
        )
      },
    },
  ]

  // data: customerData as Resources[],
  const table = useReactTable({
    data: customerData as Resources[],
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
    },
  })

  function handlePagination(page: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, first: page }))
  }

  function handleRowsPagination(e: string) {
    const newRows = Number(e)
    const newTotalPages = Math.max(1, Math.ceil((customerCount ?? 0) / newRows)) // Ensure at least 1 page
    const newPage = Math.min(filters.page, newTotalPages - 1) // Ensure valid page index
    const newStart = Math.max(0, newPage * newRows) // Ensure start is never negative

    setFilters((prevFilters: any) => ({
      ...prevFilters,
      rows: newRows,
      page: newPage,
      start: newStart,
    }))
    table.setPageSize(Number(e))
  }

  useEffect(() => {
    refetch()
  }, [props?.type])
  const handleSearch = (type: string) => {
    if (!searchQuery || searchQuery?.trim() === '') {
      return toast({
        variant: 'destructive',
        title: 'Search field is empty. Enter a keyword to see results.',
      })
    }
    setFilters((prevFilters: any) => {
      const { search, ...rest } = prevFilters
      console.log('searching', search)

      if (type == 'clear') setSearchQuery('')
      return type == 'clear'
        ? { ...rest, first: 0 }
        : { ...prevFilters, search: searchQuery, first: 0 }
    })
  }
  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4 ">
      <div className="flex items-center justify-between my-2">
        <div className=" text-4xl font-semibold capitalize">
          {/* {props?.type ?? "Customers"} */}
        </div>
        <div className="  font-semibold capitalize border rounded-md p-0.5 border-secondary">
          <div className="flex">
            <Input
              type={'text'}
              value={searchQuery}
              placeholder="Search"
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch('submit')}
              className="border-none rounded-none"
              disabled={filters?.search ? true : false}
            />
            <Button
              disabled={filters?.search ? true : false}
              onClick={() => handleSearch('submit')}
              className={`w-fit p-2 text-black  disabled:pointer-events-auto disabled:cursor-not-allowed `}
            >
              <i className="fa-solid text-xl fa-magnifying-glass te"></i>
            </Button>
            {filters?.search && (
              <Button
                onClick={() => handleSearch('clear')}
                className={`w-fit ml-2 p-2 px-3 text-white bg-red-500  disabled:pointer-events-auto disabled:cursor-not-allowed `}
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className=" ">
        <ScrollArea className="w-full ">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {isLoading ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              {!isError ? (
                <Table className="w-full overflow-x-scroll ">
                  <TableHeader className="border-b border-secondary ">
                    {table?.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                          return (
                            <TableHead key={header.id}>
                              {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                  )}
                            </TableHead>
                          )
                        })}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table?.getRowModel()?.rows?.length ? (
                      table?.getRowModel()?.rows?.map((row) => (
                        <TableRow
                          key={row.id}
                          data-state={row.getIsSelected() && 'selected'}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell className="" key={cell.id}>
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={columns.length}
                          className="h-24 text-center"
                        >
                          No results.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              ) : (
                <>No Data Found</>
              )}
            </>
          )}
        </ScrollArea>
      </div>
      {isLoading ? (
        <></>
      ) : (
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
            Page {filters.first + 1} of{' '}
            {Math.ceil((customerCount ?? 0) / filters.rows)}
          </div>

          <div className="flex items-center justify-center space-x-6 lg:space-x-8">
            <PaginationSelect
              rows={filters.rows}
              onChange={(e: any) => handleRowsPagination(e.target.value)}
            />

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => handlePagination(0)}
                disabled={filters.first === 0}
              >
                <span className="sr-only">Go to first page</span>
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => handlePagination(filters?.first - 1)}
                disabled={filters?.first === 0}
              >
                <span className="sr-only">Go to previous page</span>
                <ChevronLeftIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => handlePagination(filters.first + 1)}
                disabled={
                  (filters.first + 1) * filters.rows > (customerCount ?? 0) ||
                  Math.ceil((customerCount ?? 0) / filters.rows) ==
                    filters.first + 1
                }
              >
                <span className="sr-only">Go to next page</span>
                <ChevronRightIcon className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() =>
                  handlePagination(
                    Math.ceil((customerCount ?? 0) / filters.rows) - 1
                  )
                }
                disabled={
                  (filters.first + 1) * filters.rows > (customerCount ?? 0) ||
                  Math.ceil((customerCount ?? 0) / filters.rows) ==
                    filters.first + 1
                }
              >
                <span className="sr-only">Go to last page</span>
                <DoubleArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
