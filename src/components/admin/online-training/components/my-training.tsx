import { useEffect, useMemo, useState } from 'react'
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
} from '../../../ui/tooltip'

import { Button } from '../../../ui/button'
import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/table'

import { customTruncateHandler } from '../../../utils/helper'
import { useMyCoursesQuery } from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import { Input } from '../../../ui/input'
import { RootState } from '../../../../app/store'
import { useOnlineTrainingStateContext } from './state-management/online-training-state-context'
import { toast } from '../../../ui/use-toast'

export type Resources = {
  id: number
  name: string
  completion: number
  status: string
  wallet_address: string
  profile_pic: string
  quantity: number
  total_count: number
  hours: string
  total_progress: number
  total_completed: number
  Role: any
  title: string
  is_completed: boolean
  start_time: Date
}

const initialFilters = {
  first: 0,
  rows: 10,
}

type courseLessonDataTableType = {
  pageName: string
  disable?: boolean
}

export const exportTrainingListFileHeaders = [
  'Course Name',
  'Category',
  'Training Time',
  'Seats Purchase',
  'User Assigned',
  'Course Inprogress',
  'Course Completed',
]

export default function MyTrainingTable(props: courseLessonDataTableType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { setOnlineTrainingProviderState } = useOnlineTrainingStateContext()

  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState<any>(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  // APi
  const { currentData, isLoading, isError }: any = useMyCoursesQuery(
    {
      ...filters,
      user_id: loginValue?.id?.toString(),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const customerData = useMemo(() => {
    if (Array.isArray(currentData?.response?.data)) {
      setOnlineTrainingProviderState((prev) => ({
        ...prev,
        trainingList: currentData.response.data,
      }))
      return currentData.response.data
    } else return []
  }, [currentData?.response])

  const customerCount = useMemo(() => {
    return Array.isArray(currentData?.response?.count)
      ? +currentData?.response?.count[0]?.course_count
      : 0
  }, [currentData?.response])

  const columns: ColumnDef<Resources>[] = [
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

  useEffect(() => {
    if (props.pageName) {
      setOnlineTrainingProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName])

  function handlePagination(page: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, first: page }))
  }

  // useEffect(() => {
  //   refetch()
  // }, [props?.pageName])

  const handleSearch = (type: string) => {
    if (!searchQuery || searchQuery?.trim() === '') {
      return toast({
        variant: 'destructive',
        title: 'Value is Required.',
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
    <div className="w-full min-h-[75vh] max-h-[80vh] space-y-2 bg-white rounded-md px-4">
      <div className="flex items-center justify-end gap-2">
        <div className="  font-semibold capitalize border rounded-md p-0.5 border-secondary">
          <div className="flex">
            <Input
              type={'text'}
              value={searchQuery}
              placeholder="Search"
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-none rounded-none"
            />
            <Button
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
        <ScrollArea className="w-full max-h-[70vh] overflow-y-auto ">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {isLoading ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              {!isError ? (
                <Table className="w-full overflow-x-scroll h-[75vh] ">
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
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium">Rows per page</p>
              <select
                title="pagination"
                value={`${filters.rows}`}
                onChange={(e) => {
                  setFilters((prevFilters: any) => ({
                    ...prevFilters,
                    rows: Number(e.target.value),
                    first: 0,
                  }))
                  table.setPageSize(Number(e.target.value))
                }}
              >
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <option key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </option>
                ))}
              </select>
            </div>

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
