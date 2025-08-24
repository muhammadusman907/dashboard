import React, { useState } from 'react'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../ui/select'
import { customTruncateHandler } from '../../utils/helper'
import { useUserActivityQuizDetailReportQuery } from '../../../app/services/user-activity'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'

const initialFilters: any = {
  first: 0,
  rows: 10,
  // skip: 10,
}
type reportQuizActivity = {
  type?: string
  disable?: boolean
  user_id: number
  cid: number
  ucid: number
  quiz_id: number
}

export default function UserActivityQuizDetailTable(props: reportQuizActivity) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const { user_id, cid, ucid, quiz_id } = props

  const [filters, setFilters] = useState<any>(initialFilters)

  // APi
  const { currentData, isLoading, isError }: any =
    useUserActivityQuizDetailReportQuery(
      {
        user_id,
        cid,
        ucid,
        quiz_id,
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )

  const detailsData = React.useMemo(() => {
    return Array.isArray(currentData?.response) ? currentData.response.data : []
  }, [currentData?.response])

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'question',
      header: '	Question',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {customTruncateHandler(row?.original?.question, 40)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">{row?.original?.question}</p>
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
      accessorKey: 'point',
      header: 'Point',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4   relative w-fit">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" w-full">
                    {row?.original?.point}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.point}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'correct',
      header: 'Correct',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.correct}
          </div>
        )
      },
    },
    {
      accessorKey: 'incorrect',
      header: 'Incorrect',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.correct === 0 ? 1 : 0}
          </div>
        )
      },
    },
    {
      accessorKey: 'time',
      header: 'Time',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden capitalize">
            {/* {row?.original?.end_time - row?.original?.end_time} */}
            {row?.original?.time_spent}
          </div>
        )
      },
    },
  ]

  const table = useReactTable({
    data: detailsData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      <div className="flex items-center justify-between my-2">
        <div className=" text-4xl font-semibold capitalize">
          <p className="text-[1.3rem] text-gray-400 font-semibold capitalize">
            User Statistics : {loginValue?.full_name}
          </p>
          {/* {props?.type ?? "Customers"} */}
        </div>
      </div>
      <div className=" ">
        <ScrollArea className="w-full ">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {isLoading && !isError ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              {!isError && !isLoading ? (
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
            {Math.ceil((currentData?.response?.count ?? 0) / filters.rows)}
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
                // onClick={() => handlePagination(0)}
                disabled={filters.first === 0}
              >
                <span className="sr-only">Go to first page</span>
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                // onClick={() => handlePagination(filters?.first - 1)}
                disabled={filters?.first === 0}
              >
                <span className="sr-only">Go to previous page</span>
                <ChevronLeftIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                // onClick={() => handlePagination(filters.first + 1)}
                disabled={
                  (filters.first + 1) * filters.rows >
                    (currentData?.response?.count ?? 0) ||
                  Math.ceil(
                    (currentData?.response?.count ?? 0) / filters.rows
                  ) ==
                    filters.first + 1
                }
              >
                <span className="sr-only">Go to next page</span>
                <ChevronRightIcon className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                disabled={
                  (filters.first + 1) * filters.rows >
                    (currentData?.response?.count ?? 0) ||
                  Math.ceil(
                    (currentData?.response?.count ?? 0) / filters.rows
                  ) ==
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
