import React, { useState } from 'react'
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
import { useNavigate } from 'react-router-dom'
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
import { useAppSelector } from '../../../app/hooks'
import { Input } from '../../ui/input'
import { RootState } from '../../../app/store'
import { useGetWorkerCertificatesQuery } from '../../../app/services/certificates'
import { IWorkerGetCertificate } from '../../../app/types'
import { paginationOptions } from '../../common/custom-select'
import PaginationSelect from '../../common/pagination/pagination-select'
import { toast } from '../../ui/use-toast'

const initialFilters = {
  page: 0,
  start: 0,
  rows: Number(paginationOptions[0].value),
  search: '',
}

export function WorkerCertificates() {
  const navigate = useNavigate()

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  // const [selectedOption, setSelectedOption] = useState<TOption>({
  //   label: String(initialFilters.rows),
  //   value: initialFilters.rows,
  // })

  // APi
  const { currentData, isFetching, isError } = useGetWorkerCertificatesQuery(
    {
      ...filters,
      user_id: loginValue?.id,
      status: 'ALL',
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const certificateList = React.useMemo(() => {
    return Array.isArray(currentData?.response.data)
      ? currentData.response.data
      : []
  }, [currentData?.response])

  const dataCount = React.useMemo(() => {
    return Array.isArray(currentData?.response)
      ? +currentData?.response.assignmentCount
      : 0
  }, [currentData?.response])

  const columns: ColumnDef<IWorkerGetCertificate>[] = [
    {
      header: 'CERTIFICATE TYPE',
      accessorKey: 'name',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-max">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-max">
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
      header: 'Priority',
      accessorKey: 'type',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(row?.original?.type)}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.type}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'STATUS',
      accessorKey: 'status',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger
                  className={`  border rounded-full py-[3px] px-2 text-xs capitalize  ${row?.original?.status === 'APPROVED' ? 'border-[#beac00] text-[#beac00]' : 'border-rose-400 text-rose-400'} `}
                >
                  {customTruncateHandler(
                    row?.original?.status?.toLocaleLowerCase()
                  )}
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
  ]

  console.log({ certificateList })

  const table = useReactTable({
    data: certificateList,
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
      pagination: {
        pageSize: filters.rows,
        pageIndex: 0,
      },
    },
  })

  function handlePagination(page: number, start: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, page, start }))
  }

  function handleRowsPagination(e: string) {
    setFilters((prevFilters: any) => ({
      ...prevFilters,
      rows: Number(e),
      start: 0,
    }))
    table.setPageSize(Number(e))
  }

  //   useEffect(() => {
  //     refetch()
  //   }, [props?.type])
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
        ? { ...rest, start: 0 }
        : { ...prevFilters, search: searchQuery, start: 0 }
    })
  }
  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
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
              onClick={() => handleSearch('submit')}
              disabled={filters?.search ? true : false}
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
        <ScrollArea className="w-full">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {isFetching ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              {!isError ? (
                <Table className="w-full sm:max-h-[40vh] lg:max-h-[50vh] xl:max-h-[60vh] 2xl:max-h-[65vh] overflow-y-auto scrollbar-thin ">
                  <TableHeader className="border-b border-secondary ">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead
                            key={header.id}
                            onClick={() => header.column.toggleSorting()}
                          >
                            {header.isPlaceholder ? null : (
                              <>
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                                {header.column.getIsSorted() ? (
                                  header.column.getNextSortingOrder() ? (
                                    <i className="fa-solid fa-arrow-down-wide-short ml-1"></i>
                                  ) : (
                                    <i className="fa-solid fa-arrow-up-wide-short ml-1"></i>
                                  )
                                ) : (
                                  <i className="fa-solid fa-sort ml-1"></i>
                                )}
                              </>
                            )}
                          </TableHead>
                        ))}
                      </TableRow>
                    ))}
                  </TableHeader>
                  {/* {console.log("data ---->" , table.getRowModel().rows.length)} */}
                  <TableBody>
                    {table.getRowModel().rows.length ? (
                      table.getRowModel().rows.map((row) => (
                        <TableRow
                          onClick={() =>
                            navigate(
                              `/certificates/${row.original.status === 'MISSING' ? 'add' : 'edit'}/${row.original.id}/${row.original.certificate_type_id}`
                            )
                          }
                          key={row.id}
                          data-state={row.getIsSelected() && 'selected'}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id}>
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
      {dataCount > 9 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          {dataCount > 0 ? (
            <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
              Page {filters.page + 1} of{' '}
              {Math.ceil((dataCount ?? 1) / filters.rows)}
            </div>
          ) : (
            <></>
          )}

          <div className="flex items-center justify-center space-x-6 lg:space-x-8">
            <PaginationSelect
              rows={filters.rows}
              onChange={(e: any) => handleRowsPagination(e.target.value)}
            />

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => handlePagination(0, 0)}
                disabled={filters.page === 0}
              >
                <span className="sr-only">Go to first page</span>
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() =>
                  handlePagination(
                    filters?.page - 1,
                    filters?.start - filters.rows
                  )
                }
                disabled={filters?.page === 0}
              >
                <span className="sr-only">Go to previous page</span>
                <ChevronLeftIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() =>
                  handlePagination(
                    filters.page + 1,
                    filters.start + filters.rows
                  )
                }
                disabled={
                  (filters.page + 1) * filters.rows > (dataCount ?? 0) ||
                  Math.ceil((dataCount ?? 0) / filters.rows) == filters.page + 1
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
                    Math.ceil((dataCount ?? 0) / filters.rows) - 1,
                    Math.floor((dataCount ?? 0 - 2) / filters.rows) *
                      filters.rows
                  )
                }
                disabled={
                  (filters.page + 1) * filters.rows > (dataCount ?? 0) ||
                  Math.ceil((dataCount ?? 0) / filters.rows) == filters.page + 1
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
