import React, { useState } from 'react'
import {
  ColumnDef,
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
import { useAppSelector } from '../../../app/hooks'
import { Input } from '../../ui/input'
import { RootState } from '../../../app/store'
// import { useGetHazwoperCertificateTypesQuery } from '../../../app/services/certificates'
// import { IGetHazwoperCertificateTypes, ResponseObject } from '../../../app/types'
import { paginationOptions } from '../../common/custom-select'
import PaginationSelect from '../../common/pagination/pagination-select'
import { toast } from '../../ui/use-toast'
// import moment from 'moment-timezone'
// import { Badge } from '../../ui/Badge'
import {
  useGetDivisionsQuery,
  useGetLocationsQuery,
  useUpdateDivisionMutation,
} from '../../../app/services/location-and-division'
import { IGetLocationDivisionResponse } from '../../../app/services/location-and-division/type'
import { useNavigate } from 'react-router-dom'
import AddDivisionModal from './components/modal/add-division-modal'
import { useStateContext } from './components/state-management/add-type-location'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../ui/dropdown-menu'
// const awsCertificateBaseUrl = import.meta.env.VITE_AWS_CERTIFICATE_BASE_URL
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
  const [divisionId, setDivisionId] = useState(null)

  let leader_id = null
  if (window.location.pathname.includes('admin')) {
    leader_id = loginValue.id
  }

  console.log({ leader_id })

  // APi
  const { currentData, isFetching, isError, refetch, isLoading } =
    useGetLocationsQuery(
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
  const [updateDivision] = useUpdateDivisionMutation()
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

  const locationList = React.useMemo(() => {
    const locationData = currentData?.response?.data
    console.log({ locationData })
    return Array.isArray(locationData) ? locationData : []
  }, [currentData?.response])

  const locationCount = React.useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? +currentData?.response?.locationCount
      : 0
  }, [currentData?.response])
  const handleDelete = async () => {
    try {
      if (!divisionId) {
        toast({
          title: 'Invalid parameter or missing ID!',
        })
        return
      }
      await updateDivision({
        payload: { is_deleted: true },
        id: divisionId,
      })
      toast({
        variant: 'success',
        title: 'Division deleted successfully!',
      })
      refetch()
    } catch (error) {
      toast({
        title: 'Failed to delete Division!',
      })
      console.error('Error updating Division:', error)
    }
  }
  const columns: ColumnDef<IGetLocationDivisionResponse>[] = [
    {
      header: 'Locaion/Division',
      accessorKey: 'division.name',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full text-gray-500">
                      {customTruncateHandler(row?.original?.division?.name, 40)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.division?.name}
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
    {
      header: 'Address',
      accessorKey: 'location.address',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 relative w-fit">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="w-full">
                    {customTruncateHandler(
                      row?.original?.location?.address,
                      40
                    )}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">
                      {row?.original?.location?.address}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
      sortingFn: (rowA, rowB) => {
        const locationA =
          rowA?.original?.locations
            ?.map((loc) => loc.address || '')
            .join(' ') || ''
        const locationB =
          rowB?.original?.locations
            ?.map((loc) => loc.address || '')
            .join(' ') || ''
        return locationA.localeCompare(locationB)
      },
    },
    {
      header: 'Action',
      accessorKey: '',
      cell: () => {
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 hover:bg-gray-200 rounded-full text-gray-500">
                <i className="fa-solid fa-ellipsis-vertical"></i>
              </button>
            </DropdownMenuTrigger>
            {/* Dropdown Content */}
            <DropdownMenuContent align="end" side="top" className="z-[1000000]">
              <DropdownMenuItem
                onClick={() => {
                  console.log('Edit action')
                  setIsOpen(true)
                }}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  console.log('Delete action')
                  handleDelete()
                }}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const table = useReactTable({
    data: locationList,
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
                            className={`cursor-pointer  ${header?.id?.toLowerCase() === 'action' ? 'text-right' : ''}`}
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
                          {row.original.division !== null && (
                            <TableRow
                              className="bg-gray-100 font-bold "
                              data-state={row.getIsSelected() && 'selected'}
                              onClick={() => {
                                setDivisionId(row.original?.division?.id)
                                // setIsOpen(true)
                              }}
                            >
                              {row.getVisibleCells().map((cell) => (
                                <TableCell
                                  key={cell.id}
                                  className={`${cell?.column?.id?.toLowerCase() === 'action' ? 'flex justify-end text-right ' : ''}`}
                                >
                                  {/* // {console.log({cell})} */}
                                  {flexRender(
                                    cell.column.columnDef.cell,
                                    cell.getContext()
                                  )}
                                </TableCell>
                              ))}
                            </TableRow>
                          )}
                          {row.original.locations &&
                            row.original.locations.map((location: any) => (
                              <TableRow
                                key={`${row.id}-location-${location.id}`}
                                className="cursor-pointer"
                                onClick={() =>
                                  navigate(
                                    `/admin/locations/edit/${location.id}`
                                  )
                                }
                              >
                                {columns.map((_, index) => (
                                  <TableCell
                                    key={`${row.id}-location-${location.id}-${index}`}
                                  >
                                    {index === 0 ? (
                                      <span
                                        className={`text-gray-600 text-sm font-semibold ${row.original.division !== null ? 'ps-3' : ''} `}
                                      >
                                        {customTruncateHandler(
                                          location.name,
                                          40
                                        )}
                                      </span>
                                    ) : index === 1 ? (
                                      <span className="text-gray-600 text-sm font-semibold ps-3">
                                        {customTruncateHandler(
                                          location.address,
                                          40
                                        )}
                                      </span>
                                    ) : (
                                      '' // Optionally handle other columns if needed
                                    )}
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))}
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
          <AddDivisionModal
            setIsOpen={setIsOpen}
            isOpen={isOpen}
            id={divisionId ?? undefined}
          />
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
