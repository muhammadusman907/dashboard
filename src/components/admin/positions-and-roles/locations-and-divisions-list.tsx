import React, { useState } from 'react'
import {
  ColumnDef,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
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
import { useAppSelector } from '../../../app/hooks'
import { Input } from '../../ui/input'
import { RootState } from '../../../app/store'

import { paginationOptions } from '../../common/custom-select'
import PaginationSelect from '../../common/pagination/pagination-select'
import { toast } from '../../ui/use-toast'

import { useGetDivisionsQuery } from '../../../app/services/location-and-division'
import { useNavigate } from 'react-router-dom'
import AddDivisionModal from './components/modal/add-division-modal'
import { useStateContext } from './components/state-management/add-type-location'
import { useGetPositionsQuery } from '../../../app/services/position-and-role'
import { IGetPositionsResponse } from '../../../app/services/position-and-role/type'

const initialFilters = {
  page: 0,
  start: 0,
  rows: Number(paginationOptions[0].value),
  search: '',
  createdBy: 1,
}

export function LocationsAndDivisionsList() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const navigate = useNavigate()
  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const [isOpen, setIsOpen] = useState(false)
  // const {  singlePositionState  } =
  //   useStateContext()
  let leader_id = null
  if (window.location.pathname.includes('admin')) {
    leader_id = loginValue.id
  }

  console.log({ leader_id })

  const { currentData, isFetching, isError, refetch, isLoading } =
    useGetPositionsQuery(
      {
        ...filters,
        ...(leader_id !== null
          ? { createdBy: leader_id }
          : { createdBy: loginValue.id }),
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )
  console.log({ currentData })
  const {
    currentData: divisions,
    isFetching: isDivisionFetcthing,
    isError: isDivisionError,
  } = useGetDivisionsQuery(
    { createdBy: loginValue.id },
    { refetchOnMountOrArgChange: true }
  )
  console.log(divisions, isDivisionFetcthing, isDivisionError)
  const { fetchState } = useStateContext()

  React.useEffect(() => {
    fetchState.setRefetch(() => refetch)
  }, [refetch, fetchState])

  const positionList = React.useMemo(() => {
    const positionData = currentData?.response?.data
    return Array.isArray(positionData) ? positionData : []
  }, [currentData?.response])

  const locationCount = React.useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? +currentData?.response?.positionCount
      : 0
  }, [currentData?.response])
  const columns: ColumnDef<IGetPositionsResponse>[] = [
    {
      accessorKey: 'name',
      header: () => <>Position</>,
      cell: ({ row }) => (
        <div
          style={{
            paddingLeft: `${row.depth * 2}rem`,
          }}
          className="flex items-center gap-4 relative w-fit"
        >
          <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="w-full text-gray-500">
                  {customTruncateHandler(row?.original?.name, 40)}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-normal">{row?.original?.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      ),
    },
    {
      header: 'Active Worker(s)',
      accessorKey: 'user_list',
      cell: ({ row }) => {
        const userList = row?.original?.user_list || ''
        const userArray = userList.split(',').map((user: any) => user.trim())
        const userCount = userArray.length

        return (
          <div className="flex items-center gap-4 relative w-fit">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="w-full text-gray-500">
                    {userCount === 1
                      ? customTruncateHandler(userArray[0], 40)
                      : `${userCount} Workers`}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">
                      {userCount === 1
                        ? userArray[0]
                        : `Users: ${userArray.join(', ')}`}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Status',
      accessorKey: 'active',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {customTruncateHandler(
                        row?.original?.active ? '🟢' : '🔴',
                        40
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.active
                          ? 'Position is Active'
                          : 'Position is In-Active'}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </>
        )
      },
    },
  ]
  const getSubRows = (row: any) => row.children || []
  const table = useReactTable({
    data: positionList,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getSubRows,
    getExpandedRowModel: getExpandedRowModel(),
    state: {
      expanded: true,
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

  const handleSearch = (type: string) => {
    if (!searchQuery || searchQuery?.trim() === '') {
      return toast({
        variant: 'destructive',
        title: 'value is required.',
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

  function handleRowsPagination(e: string) {
    const newRows = Number(e)
    const newTotalPages = Math.max(1, Math.ceil((locationCount ?? 0) / newRows)) // Ensure at least 1 page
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
  console.log({ isLoading })
  return !isLoading ? (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      <div className="flex items-center justify-between">
        <div className=" text-4xl font-semibold capitalize"></div>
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
              className={`w-fit p-2 text-black  disabled:pointer-events-auto disabled:cursor-not-allowed `}
              disabled={filters?.search ? true : false}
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
                            className=" cursor-pointer"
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
                  <TableBody>
                    {table.getRowModel().rows.length ? (
                      table.getRowModel().rows.map((row) => (
                        <React.Fragment key={row.id}>
                          {/* Render Parent Row */}
                          {/* {console.log({row})} */}
                          <TableRow
                            onClick={() => {
                              navigate(
                                `/admin/positions/edit/${row.original.id}`
                              )
                              localStorage.setItem(
                                'position',
                                JSON.stringify(row.original)
                              )
                            }}
                            className="font-bold w-full"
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
                        </React.Fragment>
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
          <AddDivisionModal setIsOpen={setIsOpen} isOpen={isOpen} />
        </ScrollArea>
      </div>

      {!isFetching && !isError && table.getRowModel().rows.length !== 0 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
            Page {filters.page + 1} of{' '}
            {Math.ceil((locationCount ?? 0) / filters.rows)}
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
                  (filters.page + 1) * filters.rows >= (locationCount ?? 0) ||
                  Math.ceil((locationCount ?? 0) / filters.rows) ==
                    filters.page + 1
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
                    Math.ceil((locationCount ?? 0) / filters.rows) - 1,
                    Math.floor((locationCount ?? 0 - 2) / filters.rows) *
                      filters.rows
                  )
                }
                disabled={
                  (filters.page + 1) * filters.rows >= (locationCount ?? 0) ||
                  Math.ceil((locationCount ?? 0) / filters.rows) ==
                    filters.page + 1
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
  ) : (
    <div className="w-full text-2xl text-center flex flex-col gap-2">
      <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
      Loading...
    </div>
  )
}
