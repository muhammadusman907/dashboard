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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../ui/select'
import { customTruncateHandler, displayDate } from '../../../utils/helper'
import { useCoursesQuery } from '../../../../app/services/courses'
import { Progress } from '../../../ui/progress'
import { useAppSelector } from '../../../../app/hooks'
import { Input } from '../../../ui/input'
import { RootState } from '../../../../app/store'

export type Resources = {
  id: number
  name: string
  completion: number
  status: string
  wallet_address: string
  profile_pic: string
  Role: any

  is_completed: boolean
  start_time: Date
}

const initialFilters: any = {
  first: 0,
  rows: 10,
}
type customerDataTableType = {
  type?: string
  disable?: boolean
}

export default function CourseDataTable(props: customerDataTableType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  // use toast
  const [sorting, setSorting] = useState<SortingState>([])

  const [filters, setFilters] = useState<any>(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  // APi
  const { currentData, refetch }: any = useCoursesQuery(
    new URLSearchParams({
      ...filters,
      user_id: loginValue?.id?.toString(),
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
    return Array.isArray(currentData?.count)
      ? +currentData.response?.count[0]?.course_count
      : 0
  }, [currentData?.response])

  console.log('customerData', customerData)

  // handle modal
  // const handleEnbled = (data: any) => {
  //   setSelectedItem({ id: data?.id, name: data?.name, code: data?.code });
  //   openChangeHandler();
  // };
  // columns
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
      accessorKey: 'progress',
      header: 'Progress',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(row?.original?.status)}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.status}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      accessorKey: 'completion',
      header: 'Completion',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis relative w-36">
            <Progress
              className="w-full"
              indicatorColor="bg-primary"
              value={+row?.original?.completion}
            />
          </div>
        )
      },
    },
    {
      accessorKey: 'Start Time',
      header: 'Start Time',
      cell: ({ row }) => (
        <div className="capitalize text-ellipsis whitespace-nowrap ">
          {displayDate(row?.original?.start_time)}
        </div>
      ),
    },

    {
      id: 'actions',
      enableHiding: false,
      header: 'Actions',
      cell: ({ row }) => {
        return (
          <>
            {row?.original?.is_completed ? (
              <>
                <div className="flex divide-x divide-gray-800 row">
                  <Button className=" text-black rounded-2xl align-middle select-none font-sans font-bold text-center uppercase transition-all disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none text-xs py-3 px-6    shadow-md shadow-gray-900/10 hover:shadow-lg hover:shadow-gray-900/20 focus:opacity-[0.85] focus:shadow-none active:opacity-[0.85] active:shadow-none rounded-r-none border-r-0">
                    Review Course
                  </Button>
                  <Button className=" text-black rounded-2xl align-middle select-none font-sans font-bold text-center uppercase transition-all disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none text-xs py-3 px-6    shadow-md shadow-gray-900/10 hover:shadow-lg hover:shadow-gray-900/20 focus:opacity-[0.85] focus:shadow-none active:opacity-[0.85] active:shadow-none rounded-l-none">
                    View Certificate
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Button className=" text-black rounded-2xl">
                  Start Course
                </Button>
              </>
            )}
          </>
        )
      },
    },
  ]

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

  useEffect(() => {
    refetch()
  }, [props?.type])

  return (
    <div className="w-full space-y-2 bg-white rounded-md px-2 ">
      <div className="flex items-center justify-between my-2">
        <div className=" text-4xl font-semibold capitalize">
          {/* {props?.type ?? "Customers"} */}
        </div>
        <div className="  font-semibold capitalize border rounded-md p-0.5 border-secondary">
          <div className="flex">
            <Input
              type={'text'}
              placeholder="Search"
              className="border-none rounded-none"
            />
            <Button className="w-fit p-2">
              <i className="fa-solid text-xl fa-magnifying-glass te"></i>{' '}
            </Button>
          </div>
        </div>
      </div>
      <div className=" ">
        <ScrollArea className="w-full ">
          <ScrollBar orientation="horizontal"></ScrollBar>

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
        </ScrollArea>
      </div>

      {customerData?.length > 9 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
            Page {filters.first + 1} of{' '}
            {Math.ceil((customerCount ?? 0) / filters.rows)}
          </div>

          <div className="flex items-center justify-center space-x-6 lg:space-x-8">
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium">Rows per page</p>
              <Select
                value={`${filters.rows}`}
                onValueChange={(value) => {
                  setFilters((prevFilters: any) => ({
                    ...prevFilters,
                    rows: Number(value),
                    first: 0,
                  }))
                  table.setPageSize(Number(value))
                }}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue placeholder={filters.rows} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
