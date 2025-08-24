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
// import { useNavigate } from 'react-router-dom'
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
} from '../../../../ui/tooltip'
import { Button } from '../../../../ui/button'
import { ScrollArea, ScrollBar } from '../../../../ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../../ui/table'
import {
  customTruncateHandler,
  displayDateString,
  isValidDate,
} from '../../../../utils/helper'
import { useAppSelector } from '../../../../../app/hooks'
import { Input } from '../../../../ui/input'
import { RootState } from '../../../../../app/store'
// import {
//   useFindAllWorkersQuery,
//   useGetEmergencyRolesQuery,
// } from '../../../../../app/services/api'
import { z } from 'zod'
// import { FilterDrawer } from '../../../../common/drawers/filter-drawer'
import DynamicFiltersStateManagement from '../../../../utils/dynamic-filters-state-management'
// import { divisions, positions, timeZoneOptions } from '../worker-action/action'
import FilterDrawerMUI from '../../../../common/drawers/filter-drawer-mui'
import CustomSignupModal from './signup-modal'
import {
  useSelfSignupsQuery,
  useUpdateSelfSignupRequestStatusMutation,
} from '../../../../../app/services/self-signups'
import { useWorkerStateContext } from '../state-management/worker-state-context'
import { ISignupRequests } from './types'
import { toast } from '../../../../ui/use-toast'
import PaginationSelect from '../../../../common/pagination/pagination-select'
import { useGetAllLocationsQuery } from '../../../../../app/services/location-and-division'
import { useGetAllPositionsQuery } from '../../../../../app/services/position-and-role'
const initialFilters = {
  page: 0,
  start: 0,
  rows: 10,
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

// TODO:: These will be changed and used for filters
const FormSchema = z.object({
  // id: z.coerce.string().optional().nullable(),
  // workers: z.array(optionSchema).optional(),
  // supervisedBy: z.array(optionSchema).optional(),
  locations: z.array(optionSchema).optional(),
  // positions: z.array(optionSchema).optional(),
  status: z.array(optionsSchema).optional(),
  // workerType: z.array(optionsSchema).optional(),
  // emergencyRoles: z.array(optionsSchema).optional(),
  // greenHand: z.array(optionsSchema).optional(),
  // phoneNumberContains: z.coerce.string().optional().nullable(),
  // timezone: z.array(optionSchema).optional(),
  created_on: z.coerce.string().optional().nullable(),
  // end_date: z.coerce.string().optional().nullable(),
})

type workerDataTableType = {
  pageName: string
  disable?: boolean
}
export function SelfSignupTable(props: workerDataTableType) {
  // const navigate = useNavigate()
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  //   const [isLoading, setIsLoading] = useState(false)
  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filters, setFilters] = useState(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  // const [loadingIndex, setLoadingIndex] = useState<number | null>(null)
  const [selectedOption, setSelectedOption] = useState<{
    index: number | null
    type: string
  }>({
    index: null,
    type: '',
  })
  // const [selectedOption, setSelectedOption] = useState<TOption>({
  //   label: String(initialFilters.rows),
  //   value: initialFilters.rows,
  // })

  const { setWorkerProviderState } = useWorkerStateContext()
  const [updateSelfSignupRequestStatus, { isLoading: updateIsLoading }] =
    useUpdateSelfSignupRequestStatusMutation()
  // APi
  const { currentData, isError, isLoading, isFetching, refetch }: any =
    useSelfSignupsQuery(
      {
        ...filters,
        created_by: loginValue?.id,
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )

  const { currentData: locationsQueryData } = useGetAllLocationsQuery({
    created_by: loginValue?.id?.toString(),
  })

  const { currentData: allPositions } = useGetAllPositionsQuery({
    created_by: loginValue.id,
  })
  console.log({ allPositions })

  console.log('currentData', currentData?.response)

  useEffect(() => {
    if (props.pageName) {
      setWorkerProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName])

  const workerList = useMemo(() => {
    if (currentData?.response?.data?.length) {
      const modifiedData = currentData.response?.data?.map(
        (_: ISignupRequests) => {
          let location: any = ''
          let position: any = ''
          locationsQueryData?.response?.data?.forEach((d: any) => {
            if (d.id == _.location) location = d.name
          })
          allPositions?.response?.forEach((d: any) => {
            if (d.id == Number(_.position)) position = d.name
          })
          return {
            ..._,
            location,
            position,
          }
        }
      )
      return modifiedData
    } else return []
  }, [currentData?.response])

  console.log({ workerList })

  const dataCount = useMemo(() => {
    return currentData?.response.count ? +currentData?.response?.count : 0
  }, [currentData?.response])
  // Dynamic Filters
  // const locations = divisions.map((_) => ({
  //   label: _.label,
  //   value: _.ref,
  //   disable: false,
  // }))
  // const locations = [
  //   {
  //     label: 'Ware House',
  //     value: 'ware_house',
  //     disable: false,
  //   },
  //   {
  //     label: 'Head Office',
  //     value: 'head_office',
  //     disable: false,
  //   },
  // ]
  const [dynamicFilters, setDynamicFilters] = useState<
    z.infer<typeof FormSchema>
  >({
    // id: '',
    // workers: [],
    // supervisedBy: [],
    locations: [],
    // positions: [],
    status: [],
    // workerType: [],
    // emergencyRoles: [],
    // greenHand: [],
    // phoneNumberContains: '',
    // timezone: [],
    created_on: '',
    // end_date: '',
  })
  const DataProps = [
    {
      schema: FormSchema,
      data: [
        {
          label: 'Locations',
          name: 'locations',
          type: 'multiselect',
          dataType: 'string',
          options: locationsQueryData?.response?.data?.map((_: any) => ({
            label: _.name,
            value: String(_.id),
            disable: false,
          })),
        },
        // {
        //   label: 'Emergency Roles',
        //   name: 'emergencyRoles',
        //   type: 'multiselect',
        //   dataType: 'string',
        //   options: emergencyRoles,
        // },
        // {
        //   label: 'Positions',
        //   name: 'positions',
        //   type: 'multiselect',
        //   dataType: 'string',
        //   options: positions?.map((_) => ({
        //     label: _.label,
        //     value: _.ref,
        //     disable: false,
        //   })),
        // },
        {
          label: 'Status',
          name: 'status',
          type: 'select',
          dataType: 'string',
          options: [
            { label: 'PENDING', value: 'PENDING' },
            { label: 'APPROVED', value: 'APPROVED' },
            { label: 'REJECTED', value: 'REJECTED' },
          ],
        },
        // {
        //   label: 'Phone Number Contains',
        //   name: 'phoneNumberContains',
        //   type: 'string',
        //   dataType: 'string',
        // },
        // {
        //   label: 'Timezone',
        //   name: 'timezone',
        //   type: 'multiselect',
        //   dataType: 'string',
        //   options: timeZoneOptions?.map((_) => ({
        //     label: _.label,
        //     value: _.ref,
        //     disable: false,
        //   })),
        // },
        {
          label: 'Request Date',
          name: 'created_on',
          type: 'date',
          dataType: 'string',
        },
        // {
        //   label: 'End at',
        //   name: 'end_date',
        //   type: 'date',
        //   dataType: 'string',
        // },
      ],
    },
  ]
  useEffect(() => {
    const obj: any = {
      ...filters,
    }
    obj['locations'] = dynamicFilters?.locations?.length
      ? JSON.stringify(dynamicFilters.locations.map((_) => _.value))
      : null
    // obj['positions'] = dynamicFilters?.positions?.length
    //   ? JSON.stringify(dynamicFilters.positions.map((_) => _.value))
    //   : null
    obj['status'] = dynamicFilters?.status?.length
      ? JSON.stringify(dynamicFilters.status.map((_) => _.value))
      : null
    obj['created_on'] =
      dynamicFilters.created_on && isValidDate(dynamicFilters.created_on)
        ? new Date(dynamicFilters.created_on).toISOString()
        : ''
    // obj['end_date'] =
    //   dynamicFilters.end_date && isValidDate(dynamicFilters.end_date)
    //     ? new Date(dynamicFilters.end_date).toISOString()
    //     : ''
    setFilters(obj)
  }, [dynamicFilters])

  //   useEffect(() => {
  //     if (isLoadingEmergencyRolesData || isFetching) {
  //       setIsLoading(true)
  //     } else setIsLoading(false)
  //   }, [isFetching, isLoadingEmergencyRolesData])
  const columns: ColumnDef<ISignupRequests>[] = [
    {
      header: 'Signup Date',
      accessorKey: 'created_on',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4   relative w-max">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="w-max">
                    {displayDateString(row?.original?.created_on)}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">
                      {displayDateString(row?.original?.created_on)}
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
      header: 'First Name',
      accessorKey: 'first_name',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4  relative w-max">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="flex w-max capitalize gap-2">
                    <p>
                      {customTruncateHandler(
                        String(row?.original?.first_name),
                        40
                      )}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent className="capitalize">
                    <p className="font-normal">{row?.original?.first_name}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Last Name',
      accessorKey: 'last_name',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4  relative w-max">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="flex w-max gap-2">
                    <p>
                      {customTruncateHandler(
                        String(row?.original?.last_name),
                        40
                      )}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.last_name}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Email',
      accessorKey: 'email',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4   relative w-fit">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" w-full">
                    {customTruncateHandler(row?.original?.email, 40)}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.email}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Phone #',
      accessorKey: 'phone',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4  relative w-max">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="flex w-max gap-2">
                    <p>{String(row?.original?.phone)}</p>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.phone}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Position',
      accessorKey: 'position',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4  relative w-max">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="flex w-max gap-2">
                    <p>
                      {customTruncateHandler(String(row?.original?.position))}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.position}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Location',
      accessorKey: 'location',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4   relative w-max">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="w-max">
                    {customTruncateHandler(String(row?.original?.location), 40)}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.location}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    // {
    //   header: 'Supervisor',
    //   accessorKey: 'supervisor',
    //   cell: ({ row }) => {
    //     return (
    //       <div className="flex items-center gap-4   relative w-max">
    //         <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
    //           <TooltipProvider>
    //             <Tooltip>
    //               <TooltipTrigger className="w-max">
    //                 {customTruncateHandler(
    //                   String(row?.original?.supervisor),
    //                   40
    //                 )}
    //               </TooltipTrigger>
    //               <TooltipContent>
    //                 <p className="text-black font-normal">
    //                   {row?.original?.supervisor}
    //                 </p>
    //               </TooltipContent>
    //             </Tooltip>
    //           </TooltipProvider>
    //         </div>
    //       </div>
    //     )
    //   },
    // },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => {
        return (
          <div
            className={`w-max flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden  py-[2px] ${row.original.status === 'APPROVED' ? 'border border-[#beac00] text-[#beac00] rounded-full' : 'border-rose-400 border  text-rose-400 rounded-full '}`}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="capitalize px-2">
                  {customTruncateHandler(row?.original?.status?.toLowerCase())}
                </TooltipTrigger>
                <TooltipContent>
                  <span className="text-base font-normal capitalize">
                    {row?.original?.status?.toLowerCase()}
                  </span>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      accessorKey: 'last_logged_in',
      header: 'Last Logged In',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-start gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {displayDateString(row?.original?.last_logged_in)}
          </div>
        )
      },
    },
    {
      accessorKey: 'Action',
      header: 'Action',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-center gap-1 text-ellipsis whitespace-nowrap overflow-hidden">
            {/* View Order Action */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  {/* <Link to={`/admin/orders/view/${row?.original.order_id}`}> */}
                  <Button
                    className="text-rose-400 bg-transparent hover:bg-gray-200"
                    disabled={
                      row?.original.status === 'APPROVED' ||
                      row?.original.status === 'REJECTED' ||
                      updateIsLoading
                        ? true
                        : false
                    }
                    onClick={() =>
                      handleUpdateRequestStatus(row?.original?.id, 'REJECTED')
                    }
                  >
                    {updateIsLoading &&
                    selectedOption.index === row?.original?.id &&
                    selectedOption.type === 'REJECTED' ? (
                      <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
                    ) : (
                      // <i className="fas fa-xmark px-1"></i>
                      'Reject'
                    )}
                  </Button>
                  {/* </Link> */}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    Reject Request
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Add User Action */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  {/* <Link to={`/admin/orders/adduser/${row?.original.order_id}`}> */}
                  <Button
                    className="text-black bg-gray-200"
                    disabled={
                      row?.original.status === 'APPROVED' ||
                      row?.original.status === 'REJECTED' ||
                      updateIsLoading
                        ? true
                        : false
                    }
                    onClick={() =>
                      handleUpdateRequestStatus(row?.original?.id, 'APPROVED')
                    }
                  >
                    {/* <i className="fa-solid fa-user-plus text-sm"></i> */}
                    {updateIsLoading &&
                    selectedOption.index === row?.original?.id &&
                    selectedOption.type === 'APPROVED' ? (
                      <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
                    ) : (
                      // <i className="fas fa-check"></i>
                      'Approve'
                    )}
                  </Button>
                  {/* </Link> */}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    Create Worker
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
    data: workerList,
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
    setFilters((prevFilters: any) => ({
      ...prevFilters,
      rows: Number(e),
      start: 0,
    }))
    table.setPageSize(Number(e))
  }

  const handleUpdateRequestStatus = async (id: number, status: string) => {
    try {
      // setLoadingIndex(id)
      setSelectedOption({ index: id, type: status })
      // Show loading indicator if needed
      await updateSelfSignupRequestStatus({
        id,
        status,
      }).unwrap()
      toast({
        variant: 'success',
        title: 'Success',
        description: 'Request status updated successfully',
      })
      // Optionally refetch the table data here if necessary
      refetch()
    } catch (error) {
      console.error('Error updating status:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update the request status',
      })
    } finally {
      // setLoadingIndex(null)
      setSelectedOption({ index: null, type: '' })
    }
  }

  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      <div className="flex items-center justify-end my-2 gap-2">
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-3 bg-yellow-300 text-black rounded-lg"
        >
          Custom Signup Page
        </button>
        <CustomSignupModal isOpen={isModalOpen} setIsOpen={setIsModalOpen} />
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
        <FilterDrawerMUI
          FormSchema={FormSchema}
          DataFromProps={DataProps}
          setDynamicFilters={setDynamicFilters}
          dynamicFilters={dynamicFilters}
          // refetch={refetch}
          setFilters={setFilters}
          initialFilters={initialFilters}
        />
      </div>
      <DynamicFiltersStateManagement
        dynamicFilters={dynamicFilters}
        setDynamicFilters={setDynamicFilters as any}
        setFilters={setFilters}
      />
      <div className=" ">
        <ScrollArea className="w-full ">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {isLoading || isFetching ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              {!isError ? (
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
                                {header.column.getIsSorted()
                                  ? header.column.getNextSortingOrder()
                                    ? ' ↓'
                                    : ' ↑'
                                  : ''}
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
                          // onClick={() =>
                          //   navigate(
                          //     `/admin/workers/edit/${row.original?.user_id}`
                          //   )
                          // }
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
          {/* <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Rows per page</p>
            <CustomSelect
              options={paginationOptions}
              selectedOption={selectedOption}
              setSelectOption={setSelectedOption}
              placeholder="Select an option"
            />
          </div> */}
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
                handlePagination(filters.page + 1, filters.start + filters.rows)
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
                  Math.floor((dataCount ?? 0 - 2) / filters.rows) * filters.rows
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
    </div>
  )
}
