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
import { useNavigate, useParams } from 'react-router-dom'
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
  customTruncateHandler,
  // errorMessageHandling,
  dateToUSFormat,
  isValidDate,
} from '../../utils/helper'
import { Input } from '../../ui/input'
import {
  // useApproveRequestMutation,
  useGetCertificateApprovalsQuery,
} from '../../../app/services/certificates'
import { IGetCertificateApprovals } from '../../../app/types'
import {
  // TOption,
  paginationOptions,
} from '../../common/custom-select'
import PaginationSelect from '../../common/pagination/pagination-select'
import { toast } from '../../ui/use-toast'
import FilterDrawerMUI from '../../common/drawers/filter-drawer-mui'
import DynamicFiltersStateManagement from '../../utils/dynamic-filters-state-management'
import { z } from 'zod'
// import { toast } from '../../ui/use-toast'
// import { useAppSelector } from '../../../app/hooks'
// import { RootState } from '../../../app/store'

const initialFilters = {
  page: 0,
  start: 0,
  rows: Number(paginationOptions[0].value),
  search: '',
}
const optionSchema = z.object({
  label: z.string().optional(),
  value: z.string().optional(),
  disable: z.boolean().optional(),
})

const optionsSchema = z.object({
  label: z.string().optional(),
  value: z.string().optional(),
})
const FormSchema = z.object({
  worker: z.coerce.string().optional().nullable(),
  positions: z.array(optionSchema).optional(),
  status: z.array(optionsSchema).optional(),
  priority: z.array(optionsSchema).optional(),
  start_date: z.coerce.string().optional().nullable(),
  end_date: z.coerce.string().optional().nullable(),
})
export function CertificateApprovals() {
  const { id: certificateTypeId } = useParams<{ id: string }>()
  // const { value: loginValue } = useAppSelector(
  //   (state: RootState) => state.login
  // )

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

  const navigate = useNavigate()

  // APi
  const { currentData, isFetching, isError } = useGetCertificateApprovalsQuery(
    {
      ...filters,
      certificateTypeId: Number(certificateTypeId),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )
  // const [approveRequestMutation, { isLoading: isLoadingApprove }] =
  //   useApproveRequestMutation()

  const certificateApprovalList = useMemo(() => {
    return Array.isArray(currentData?.response.approvals)
      ? currentData.response.approvals
      : []
  }, [currentData?.response.approvals])

  const dataCount = useMemo(() => {
    return Array.isArray(currentData?.response.approvals)
      ? +currentData?.response.approvalCount
      : 0
  }, [currentData?.response])

  // const columns: ColumnDef<typeof dataList>[] = [
  const columns: ColumnDef<IGetCertificateApprovals>[] = [
    {
      header: 'CERTIFICATE TYPE / CERTIFICATE NAME',
      accessorKey: 'certificate_type',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4 relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className="flex flex-col capitalize items-start w-full">
                      {customTruncateHandler(
                        row?.original?.certificate_type,
                        40
                      )}
                      <br />
                      <p className="font-light">
                        {customTruncateHandler(
                          row?.original?.certificate_name,
                          40
                        )}
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className=" font-normal">
                        {row?.original?.certificate_type}
                        <br />
                        {row?.original?.certificate_name}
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
      header: 'WORKER',
      accessorKey: 'user',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="flex flex-col capitalize items-start">
                  <>
                    {row?.original?.user}
                    <br />
                    <p className="font-light">{row?.original?.role}</p>
                  </>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.user}
                    <br />
                    {row?.original?.role}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'LOCATION',
      accessorKey: 'type',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {row?.original?.user_location}
                  {/* {customTruncateHandler('Dummy Location', 40)} */}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.user_location}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'PRIORITY',
      accessorKey: 'priority',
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
          <div
            className={`w-max flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden  py-[2px] ${row.original.status === 'APPROVED' ? 'border border-[#beac00] text-[#beac00] rounded-full' : 'border-rose-400  text-rose-400 rounded-full border'}`}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="capitalize px-2">
                  {customTruncateHandler(row?.original?.status?.toLowerCase())}
                </TooltipTrigger>
                <TooltipContent>
                  <span className="text-base font-normal capitalize">
                    {row?.original?.status}
                  </span>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'ISSUE DATE / EXPIRY DATE',
      accessorKey: 'issue_date',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(
                    dateToUSFormat(row?.original?.issue_date)
                  )}
                  <br />
                  <span className="flex font-light font-sm ">
                    {customTruncateHandler(
                      dateToUSFormat(row?.original?.expiry_date)
                    )}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    <>
                      {dateToUSFormat(row?.original?.issue_date)}
                      <br />
                      {dateToUSFormat(row?.original?.expiry_date)}
                    </>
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
    data: certificateApprovalList,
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
  const [hasMounted, setHasMounted] = useState(false)
  const [dynamicFilters, setDynamicFilters] = useState<
    z.infer<typeof FormSchema>
  >({
    worker: '',
    positions: [],
    priority: [],
    status: [],
    start_date: '',
    end_date: '',
  })

  // const handleApprove = async (certificateId: number) => {
  //   await approveRequestMutation({
  //     certificateId,
  //     approverId: Number(loginValue?.id),
  //     approvalDate: new Date(),
  //   })
  //     .unwrap()
  //     .then((_) => {
  //       refetch()
  //       toast({
  //         variant: 'success',
  //         title: _.response,
  //       })
  //     })
  //     .catch((e) => {
  //       toast({
  //         variant: 'destructive',
  //         title: errorMessageHandling(e),
  //       })
  //     })
  // }
  const DataProps = [
    {
      schema: FormSchema,
      data: [
        {
          label: 'Positions',
          name: 'positions',
          type: 'multiselect',
          dataType: 'string',
          options: [
            { label: 'EHS Assistance Manager', value: 'EHS Assistance Manage' },
            { label: 'EHS Manager', value: 'EHS Manager' },
            { label: 'EHS Supervisor', value: 'EHS Supervisor' },
            { label: 'EHS Student', value: 'EHS Student' },
          ],
        },
        {
          label: 'Status',
          name: 'status',
          type: 'select',
          dataType: 'string',
          options: [
            { label: 'Approved', value: 'APPROVED' },
            { label: 'Pending', value: 'PENDING' },
            { label: 'Rejected', value: 'REJECTED' },
          ],
        },
        {
          label: 'Worker',
          name: 'worker',
          type: 'string',
          dataType: 'string',
        },
        {
          label: 'Priority',
          name: 'priority',
          type: 'select',
          dataType: 'string',
          options: [
            { label: 'Not Required', value: 'not_required' },
            { label: 'Optional', value: 'optional' },
            { label: 'Low', value: 'low' },
            { label: 'High', value: 'high' },
            { label: 'Critical', value: 'critical' },
          ],
        },
        {
          label: 'Being from',
          name: 'start_date',
          type: 'date',
          dataType: 'string',
        },
        {
          label: 'End at',
          name: 'end_date',
          type: 'date',
          dataType: 'string',
        },
      ],
    },
  ]
  useEffect(() => {
    if (!hasMounted) {
      setHasMounted(true)
      return
    }
    console.log({ hasMounted })
    const obj: any = {
      ...filters,
    }
    obj['worker'] = dynamicFilters?.worker ? dynamicFilters.worker : ''
    obj['positions'] = dynamicFilters?.positions?.length
      ? dynamicFilters.positions.map((_) => _.value)
      : ''

    obj['status'] = dynamicFilters?.status?.length
      ? dynamicFilters.status[0].value
      : ''

    obj['priority'] = dynamicFilters?.priority?.length
      ? dynamicFilters.priority[0].value
      : ''

    obj['start_date'] =
      dynamicFilters.start_date && isValidDate(dynamicFilters.start_date)
        ? new Date(dynamicFilters.start_date).toISOString()
        : ''

    obj['end_date'] =
      dynamicFilters.end_date && isValidDate(dynamicFilters.end_date)
        ? new Date(dynamicFilters.end_date).toISOString()
        : ''

    setFilters(obj)
  }, [dynamicFilters])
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
            <FilterDrawerMUI
              FormSchema={FormSchema}
              DataFromProps={DataProps}
              setDynamicFilters={setDynamicFilters}
              dynamicFilters={dynamicFilters}
              setFilters={setFilters}
              initialFilters={initialFilters}
            />
          </div>
        </div>
      </div>
      <DynamicFiltersStateManagement
        dynamicFilters={dynamicFilters}
        setDynamicFilters={setDynamicFilters as any}
        setFilters={setFilters}
      />
      <div className=" ">
        <ScrollArea className="w-full ">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {isFetching ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              <Table className="w-full overflow-x-scroll ">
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
                {!isError ? (
                  <TableBody>
                    {table.getRowModel().rows.length ? (
                      table.getRowModel().rows.map((row) => (
                        <TableRow
                          onClick={() => {
                            navigate(
                              `/admin/certificates/edit/${certificateTypeId}/${row.original.id}`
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
                ) : (
                  // <div className='m-auto w-full border-2 border-black'>No Data Found</div>
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      No Data Found
                    </TableCell>
                  </TableRow>
                )}
              </Table>
            </>
          )}
        </ScrollArea>
      </div>
      {!isError && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
            Page {filters.page + 1} of{' '}
            {Math.ceil((dataCount ?? 0) / filters.rows)}
          </div>

          <div className="flex items-center justify-center space-x-6 lg:space-x-8">
            <div className="flex items-center space-x-2">
              <PaginationSelect
                rows={filters.rows}
                onChange={(e: any) => handleRowsPagination(e.target.value)}
              />
            </div>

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
