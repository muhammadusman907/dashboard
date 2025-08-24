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
import { useGetCertificateTypesQuery } from '../../../app/services/certificates'
import { IGetCertificateTypes } from '../../../app/types'
import { paginationOptions } from '../../common/custom-select'
import { useRoute } from '../../common/hooks/use-previous-history'
import {
  CertificatesStateType,
  useCertificatesStateContext,
} from './components/state-management/certificate-state-context'

import PaginationSelect from '../../common/pagination/pagination-select'
import { toast } from '../../ui/use-toast'
// import FilterDrawerMUI from '../../common/drawers/filter-drawer-mui'
// import DynamicFiltersStateManagement from '../../utils/dynamic-filters-state-management'
// import { z } from 'zod'

const initialFilters = {
  page: 0,
  start: 0,
  rows: Number(paginationOptions[0].value),
  search: '',
}

// const optionsSchema = z.object({
//   label: z.string().optional(),
//   value: z.string().optional(),
// })
// const FormSchema = z.object({
//   certificate_type: z.coerce.string().optional().nullable(),
//   status: z.array(optionsSchema).optional(),
// })
export function CertificateListTable() {
  const navigate = useNavigate()

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { setSelectedTab } = useRoute()

  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  // const [hasMounted, setHasMounted] = useState(false)
  const { setCertificatesProviderState } = useCertificatesStateContext()
  // APi
  const { currentData, isFetching, isError } = useGetCertificateTypesQuery(
    {
      ...filters,
      user_id: loginValue?.id,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const certificateList = React.useMemo(() => {
    setCertificatesProviderState((prev: CertificatesStateType) => ({
      ...prev,
      trainingList: currentData?.response?.data ?? [],
    }))
    return Array.isArray(currentData?.response.data)
      ? currentData.response.data
      : []
  }, [currentData?.response])

  const dataCount = React.useMemo(() => {
    return Array.isArray(currentData?.response.data)
      ? +currentData?.response.count
      : 0
  }, [currentData?.response])

  const countAssignments = (assignments: any, type: string) => {
    let retval = 0
    if (assignments.length == 0) return retval
    else
      assignments.filter((a: any) => {
        switch (type) {
          case 'optional':
            if (a.type == 'optional') retval++
            break
          default:
            if (a.type !== 'optional') retval++
            break
        }
      })
    console.log({ retval })
    return retval
  }

  const columns: ColumnDef<IGetCertificateTypes>[] = [
    {
      header: 'Certificate Type',
      accessorKey: 'name',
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
      header: 'Active',
      accessorKey: 'is_active',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {row?.original?.is_active ? '🟢' : '🔴'}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.is_active}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'Worker Assignments',
      accessorKey: 'assignments',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" capitalize">
                    {customTruncateHandler(
                      !row?.original?.assignments ||
                        row?.original?.assignments.length == 0
                        ? '-'
                        : `${countAssignments(row?.original?.assignments, 'required')} (${countAssignments(row?.original?.assignments, 'optional')})`
                    )}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-base font-normal capitalize">
                      {row?.original?.assignments.length == 0 ? (
                        'Not Required'
                      ) : (
                        <>
                          {`${countAssignments(row?.original?.assignments, 'required')} workers required`}
                          <br />
                          {`${countAssignments(row?.original?.assignments, 'optional')} workers optional`}
                        </>
                      )}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            }
          </div>
        )
      },
    },
    {
      header: 'Status',
      accessorKey: 'status',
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
      header: 'Approvals',
      accessorKey: 'approvals',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger
                    className=" capitalize"
                    onClick={() => {
                      setSelectedTab('customer-certificate-approvals')
                    }}
                  >
                    {row?.original?.approvals &&
                    row?.original?.approvals > 0 ? (
                      <div className="inline-flex items-center space-x-2 px-2 py-[2px] border border-[#beac00] text-[#beac00] rounded-full">
                        <span className="w-2 h-2 bg-[#beac00] text-[#beac00]' rounded-full"></span>
                        <span className="font-medium">
                          {row?.original?.approvals} Pending
                        </span>
                      </div>
                    ) : (
                      ''
                    )}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-base font-normal capitalize">
                      {row?.original?.approvals && row?.original?.approvals > 0
                        ? String(row?.original?.approvals)
                        : ''}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            }
          </div>
        )
      },
    },
    {
      header: 'Compliance',
      accessorKey: 'compliance',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(row?.original?.compliance)}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.compliance}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
  ]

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
        ? { ...rest, start: 0 }
        : { ...prevFilters, search: searchQuery, start: 0 }
    })
  }

  function handleRowsPagination(e: string) {
    const newRows = Number(e)
    const newTotalPages = Math.max(1, Math.ceil((dataCount ?? 0) / newRows)) // Ensure at least 1 page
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
  // const [dynamicFilters, setDynamicFilters] = useState<
  //   z.infer<typeof FormSchema>
  // >({
  //   certificate_type: '',
  //   status: [],
  // })

  // const DataProps = [
  //   {
  //     schema: FormSchema,
  //     data: [
  //       {
  //         label: 'Certificate Type',
  //         name: 'certificate_type',
  //         type: 'string',
  //         dataType: 'string',
  //       },
  //       {
  //         label: 'Status',
  //         name: 'status',
  //         type: 'select',
  //         dataType: 'string',
  //         options: [
  //           { label: 'Active', value: '1' },
  //           { label: 'Inactive', value: '0' },
  //         ],
  //       },
  //     ],
  //   },
  // ]

  // useEffect(() => {
  //   if (!hasMounted) {
  //     setHasMounted(true)
  //     return
  //   }
  //   const obj: any = {
  //     ...filters,
  //   }
  //   obj['certificate_type'] = dynamicFilters?.certificate_type
  //     ? dynamicFilters.certificate_type
  //     : ''
  //   obj['status'] = dynamicFilters?.status?.length
  //     ? dynamicFilters.status[0].value
  //     : ''
  //   setFilters(obj)
  // }, [dynamicFilters])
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
            {/* <FilterDrawerMUI
              FormSchema={FormSchema}
              DataFromProps={DataProps}
              setDynamicFilters={setDynamicFilters}
              dynamicFilters={dynamicFilters}
              setFilters={setFilters}
              initialFilters={initialFilters}
            /> */}
          </div>
        </div>
      </div>
      {/* <DynamicFiltersStateManagement
        dynamicFilters={dynamicFilters}
        setDynamicFilters={setDynamicFilters as any}
        setFilters={setFilters}
      /> */}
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
                        <TableRow
                          onClick={() => {
                            setSelectedTab('customer-certificate-overview')
                            navigate(
                              `/admin/certificates/edit/${row.original.id}`
                            )
                          }}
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
      {!isFetching && dataCount > 9 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
            Page {filters.page + 1} of{' '}
            {Math.ceil((dataCount ?? 0) / filters.rows)}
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
                  (filters.page + 1) * filters.rows >= (dataCount ?? 0) ||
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
                  (filters.page + 1) * filters.rows >= (dataCount ?? 0) ||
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
