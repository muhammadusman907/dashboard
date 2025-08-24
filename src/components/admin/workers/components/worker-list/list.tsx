import { useEffect, useMemo, useState } from 'react'
import {
  ColumnDef,
  SortingState,
  VisibilityState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../../ui/tooltip'
import { Button } from '../../../../ui/button'
import {
  customTruncateHandler,
  // errorMessageHandling,
  isValidDate,
} from '../../../../utils/helper'
import { Input } from '../../../../ui/input'
import { IFindAllWorkers } from '../../../../../app/types'
import { paginationOptions } from '../../../../common/custom-select'
import {
  useFindAllWorkersQuery,
  // useModifyMakeAdminMutation,
  // useSendWelcomeEmailMutation,
} from '../../../../../app/services/api'
import { z } from 'zod'
import DynamicFiltersStateManagement from '../../../../utils/dynamic-filters-state-management'
import { useAppSelector } from '../../../../../app/hooks'
import { RootState } from '../../../../../app/store'
// import { toast } from '../../../../ui/use-toast'
import { useWorkerStateContext } from '../state-management/worker-state-context'
import { useGetAllLocationsQuery } from '../../../../../app/services/location-and-division'
import CustomLoader from '../../../../ui/loader/loader'
import { Badge } from '../../../../ui/Badge'
import { DynamicDataTable } from './../../../../ui/table/table'
import { Pagination } from './../../../../ui/table/pagination'
import { Card, CardContent, CardHeader } from '../../../../ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '../../../../ui/avatar'
// import {User} from 'lucide-react'
// import { useGetAllPositionsQuery } from '../../../../../app/services/position-and-role'
import {
  Mail,
  Phone,
  Calendar,
  Shield,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react'
import { TableFilters } from './../../../../ui/table/filters'
import StatusCardSkeleton from '../../../../ui/loader/count-loader'
import { exportToExcel } from '../../../../utils/xlsx'
import { Progress } from '../../../../ui/progress'
import moment from 'moment-timezone'
const initialFilters = {
  page: 0,
  start: 0,
  rows: Number(paginationOptions[0].value),
  search: '',
  status_type: '',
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
  id: z.coerce.string().optional().nullable(),
  workers: z.array(optionSchema).optional(),
  supervisedBy: z.array(optionSchema).optional(),
  locations: z.array(optionSchema).optional(),
  // positions: z.array(optionSchema).optional(),
  status: z.array(optionsSchema).optional(),
  workerType: z.array(optionsSchema).optional(),
  emergencyRoles: z.array(optionsSchema).optional(),
  greenHand: z.array(optionsSchema).optional(),
  phoneNumberContains: z.coerce.string().optional().nullable(),
  timezone: z.array(optionSchema).optional(),
  start_date: z.coerce.string().optional().nullable(),
  end_date: z.coerce.string().optional().nullable(),
})

type workerDataTableType = {
  pageName: string
  disable?: boolean
}

const exportFileHeaders = [
  'ID',
  'Full Name',
  'Email',
  'Cell Phone',
  'Make Admin',
  'Status',
]

export function WorkerList(props: workerDataTableType) {
  const defaultColumns = [
    { id: 'id', header: 'ID', defaultIsVisible: true },
    // { id: 'full_name', header: 'Full Name', defaultIsVisible: true },
    { id: 'email', header: 'Email', defaultIsVisible: true },
    { id: 'location', header: 'Location', defaultIsVisible: false },
    { id: 'status', header: 'Status', defaultIsVisible: true },
    {
      id: 'weekly_reminder',
      header: 'Weekly Reminder',
      defaultIsVisible: false,
    },
    {
      id: 'worker_type',
      header: 'Worker Type',
      defaultIsVisible: true,
    },
    {
      id: 'makeAdmin',
      header: 'Make Admin',
      defaultIsVisible: true,
    },
    {
      id: 'cellPhone',
      header: 'Cell Phone',
      defaultIsVisible: true,
    },
    // {
    //   id: 'homePhone',
    //   header: 'Home Phone',
    //   defaultIsVisible: false,
    // },
    {
      id: 'officePhone',
      header: 'Office Phone',
      defaultIsVisible: false,
    },
  ]
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const navigate = useNavigate()
  // use toast
  const [sorting, setSorting] = useState<SortingState>([])
  const [searchQuery, setSearchQuery] = useState<any>(null)
  const { setWorkerProviderState } = useWorkerStateContext()

  const [filters, setFilters] = useState(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [isColumnVisibilityOpen, setIsColumnVisibilityOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState({})
  const [searchParams] = useSearchParams()
  const fullName = searchParams.get('user_id')
  const fullNameArray = fullName ? fullName.split(',') : []
  const { VITE_CLOUD_FRONT_URL } = import.meta.env
  // APi
  const { currentData, isError, isFetching } = useFindAllWorkersQuery(
    {
      ...filters,
      userId: Number(loginValue?.id),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )
  // const [sendWelcomeEmailMutation, { isLoading: sendEmailIsLoading }] =
  //   useSendWelcomeEmailMutation()

  // const [modifyMakeAdminMutation] = useModifyMakeAdminMutation()

  const { currentData: locationsQueryData } = useGetAllLocationsQuery({
    created_by: loginValue?.id?.toString(),
  })
  const compliantDataCount = useMemo(() => {
    return (
      currentData?.response?.totalCounts || {
        activeWorkersCount: 0,
        inactiveWorkersCount: 0,
      }
    )
  }, [currentData?.response?.totalCounts])

  const workerList = useMemo(() => {
    if (currentData?.response?.result.length) {
      const modifiedData = currentData.response?.result.map((_) => {
        let location: any = undefined
        locationsQueryData?.response?.data?.forEach((d: any) => {
          if (d.id == _.location) location = d.name
        })
        return {
          ..._,
          location,
        }
      })

      setWorkerProviderState((prev) => ({
        ...prev,
        trainingList: modifiedData,
      }))

      return modifiedData
    } else return []
  }, [currentData?.response?.result])

  const dataCount = useMemo(() => {
    return currentData?.response?.workersCount
      ? currentData?.response?.workersCount
      : 0
  }, [currentData?.response])

  const [dynamicFilters, setDynamicFilters] = useState<
    z.infer<typeof FormSchema>
  >({
    id: '',
    workers: fullName ? [{ label: fullName, value: fullName }] : [],
    supervisedBy: [],
    locations: [],
    // positions: [],
    status: [],
    workerType: [],
    // emergencyRoles: [],
    greenHand: [],
    phoneNumberContains: '',
    timezone: [],
    start_date: '',
    end_date: '',
  })

  useEffect(() => {
    const obj: any = {
      ...filters,
    }
    obj['id'] = dynamicFilters?.id ? +dynamicFilters.id : null

    obj['workers'] = fullName
      ? JSON.stringify(fullNameArray)
      : dynamicFilters?.workers?.length
        ? JSON.stringify(dynamicFilters.workers.map((_) => _.value))
        : null
    obj['locations'] = dynamicFilters?.locations?.length
      ? JSON.stringify(dynamicFilters.locations.map((_) => _.value))
      : null

    obj['supervisedBy'] = dynamicFilters?.supervisedBy?.length
      ? JSON.stringify(dynamicFilters.supervisedBy.map((_) => _.value))
      : null

    obj['status'] = dynamicFilters?.status?.length
      ? dynamicFilters.status[0].value
      : null

    obj['workerType'] = dynamicFilters?.workerType?.length
      ? dynamicFilters.workerType[0].value
      : null

    obj['greenHand'] = dynamicFilters?.greenHand?.length
      ? dynamicFilters.greenHand[0].value
      : null

    obj['timezone'] = dynamicFilters?.timezone?.length
      ? JSON.stringify(dynamicFilters.timezone.map((_) => _.value))
      : null

    obj['start_date'] =
      dynamicFilters.start_date && isValidDate(dynamicFilters.start_date)
        ? new Date(dynamicFilters.start_date).toISOString()
        : ''

    obj['end_date'] =
      dynamicFilters.end_date && isValidDate(dynamicFilters.end_date)
        ? new Date(dynamicFilters.end_date).toISOString()
        : ''

    setFilters(obj)
  }, [dynamicFilters, fullName])

  const filterConfig = [
    // {
    //   key: "workers",
    //   label: "Workers",
    //   type: "multiselect" as const,
    //   options:
    //     workerList?.map((_) => ({
    //       label: _.name,
    //       value: String(_.user_id),
    //     })) || [],
    // },
    // {
    //   key: "supervisedBy",
    //   label: "Supervised by",
    //   type: "multiselect" as const,
    //   options:
    //     workerList?.map((_) => ({
    //       label: _.name,
    //       value: String(_.user_id),
    //     })) || [],
    // },
    // {
    //   key: "locations",
    //   label: "Divisions/Locations",
    //   type: "multiselect" as const,
    //   options:
    //     locationsQueryData?.response?.data?.map((_: any) => ({
    //       label: _.name,
    //       value: String(_.id),
    //     })) || [],
    // },
    {
      key: 'status',
      label: 'Status',
      type: 'select' as const,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
    // {
    //   key: "workerType",
    //   label: "Worker Type",
    //   type: "select" as const,
    //   options: [
    //     { label: "EMPLOYEE", value: "EMPLOYEE" },
    //     { label: "CONTRACTOR", value: "CONTRACTOR" },
    //   ],
    // },
    // {
    //   key: "greenHand",
    //   label: "Green Hand",
    //   type: "select" as const,
    //   options: [
    //     { label: "YES", value: "YES" },
    //     { label: "NO", value: "NO" },
    //   ],
    // },
    // {
    //   key: "phoneNumberContains",
    //   label: "Phone Number Contains",
    //   type: "text" as const,
    // },
    // {
    //   key: "timezone",
    //   label: "Timezone",
    //   type: "multiselect" as const,
    //   options:
    //     timeZoneOptions?.map((_) => ({
    //       label: _.label,
    //       value: _.ref,
    //     })) || [],
    // },
    {
      key: 'start_date',
      label: 'Being from',
      type: 'date' as const,
    },
    {
      key: 'end_date',
      label: 'End at',
      type: 'date' as const,
    },
  ]

  const handleFilterChange = (newFilters: Record<string, any>) => {
    const transformedFilters: any = { ...filters }

    // Handle ID
    transformedFilters['id'] = newFilters.id ? +newFilters.id : null

    // Handle multiselect fields
    transformedFilters['workers'] = newFilters.workers?.length
      ? JSON.stringify(newFilters.workers)
      : null

    transformedFilters['locations'] = newFilters.locations?.length
      ? JSON.stringify(newFilters.locations)
      : null

    transformedFilters['supervisedBy'] = newFilters.supervisedBy?.length
      ? JSON.stringify(newFilters.supervisedBy)
      : null

    transformedFilters['timezone'] = newFilters.timezone?.length
      ? JSON.stringify(newFilters.timezone)
      : null

    // Handle select fields
    transformedFilters['status'] = newFilters.status || null
    transformedFilters['workerType'] = newFilters.workerType || null
    transformedFilters['greenHand'] = newFilters.greenHand || null

    // Handle text fields
    // transformedFilters["phoneNumberContains"] = newFilters.phoneNumberContains || null

    // Handle date fields
    transformedFilters['start_date'] = newFilters.start_date
      ? new Date(newFilters.start_date).toISOString()
      : ''

    transformedFilters['end_date'] = newFilters.end_date
      ? new Date(newFilters.end_date).toISOString()
      : ''

    setFilters(transformedFilters)
  }

  // const handleMakeAdmin = async (makeAdmin: boolean, user_id: number) => {
  //   await modifyMakeAdminMutation({
  //     makeAdmin,
  //     user_id,
  //     leader_id: loginValue?.id,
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
  const handleNavigate = (id: number) => {
    navigate(`/admin/employees/edit/${id}`)
  }
  const columns: ColumnDef<IFindAllWorkers>[] = [
    {
      header: 'Full Name',
      accessorKey: 'full_name',
      enableSorting: true,
      cell: ({ row }) => {
        const name = row?.original?.name.split(' ')
        return (
          <div className="flex items-center gap-4 relative w-max">
            <div
              className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden"
              onClick={() => handleNavigate(row.original.user_id)}
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="flex w-max capitalize gap-2">
                    <p
                      className={`bg-slate-100 rounded-full h-10 w-10 flex items-center justify-center`}
                    >
                      {row?.original?.picture ? (
                        row?.original?.picture.includes('https') ? (
                          <img
                            title="Profile Picture"
                            src={`${row?.original?.picture}`}
                            className=" object-cover rounded-full h-10 w-10"
                          />
                        ) : (
                          <img
                            title="Profile Picture"
                            src={`${VITE_CLOUD_FRONT_URL}/${row?.original?.picture}`}
                            className=" object-cover rounded-full h-10 w-10"
                          />
                        )
                      ) : (
                        name[0]?.charAt(0) + name[1]?.charAt(0)
                      )}
                    </p>
                    <div className="flex items-center text-blue-500 hover:text-blue-300 hover:underline font-medium cursor-pointer">
                      <p>
                        {customTruncateHandler(String(row?.original?.name), 30)}
                      </p>
                    </div>
                  </TooltipTrigger>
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
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4  relative w-fit">
            <div
              className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden"
              onClick={() => handleNavigate(row.original.user_id)}
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" w-full">
                    {customTruncateHandler(row?.original?.email, 40)}
                  </TooltipTrigger>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Cell Phone#',
      accessorKey: 'phone',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4   relative w-max">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger
                    className="w-max"
                    onClick={() => handleNavigate(row.original.user_id)}
                  >
                    {customTruncateHandler(
                      String(row?.original?.cellPhone ?? ''),
                      40
                    )}
                  </TooltipTrigger>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      header: 'Course Completed',
      accessorKey: 'compliant_courses',
      enableSorting: false,
      cell: ({ row }) => {
        const total = row?.original?.total_courses ?? 0
        const compliant = row?.original?.compliant_courses ?? 0
        const percentage = total > 0 ? Math.round((compliant / total) * 100) : 0

        return (
          <div
            className="flex flex-col gap-2 cursor-pointer"
            onClick={() => handleNavigate(row.original.user_id)}
          >
            <div className="text-xs text-muted-foreground text-center">
              {compliant}/{total}
            </div>
            <Progress indicatorColor="bg-primary w-32" value={percentage} />
          </div>
        )
      },
    },
    {
      header: 'Created On',
      accessorKey: 'created_on',
      enableSorting: true,
      cell: ({ row }) => {
        const date = row?.original?.created_on
        return (
          <div
            className="flex items-center gap-4"
            onClick={() => handleNavigate(row.original.user_id)}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="w-full">
                  {date ? moment(date).format('MM/DD/YYYY') : '-'}
                </TooltipTrigger>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      header: 'Role',
      accessorKey: 'user_role_id',
      cell: ({ row }) => {
        return (
          <div
            onClick={() => handleNavigate(row.original.user_id)}
            className="cursor-pointer"
          >
            {row?.original?.user_role}
          </div>
        )
      },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      enableSorting: true,
      cell: ({ row }) => {
        return (
          <div
            className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden"
            onClick={() => handleNavigate(row.original.user_id)}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Badge
                    className={`${row?.original?.status ? 'text-green-500 hover:bg-gray-100 bg-gray-100 py-1 ' : 'text-rose-500 hover:bg-gray-100 '}bg-gray-100 py-1  flex justify-center  w-fit `}
                  >
                    <i className="fa-solid fa-circle text-[0.5rem] me-2"></i>{' '}
                    {row?.original?.status ? 'Active' : 'In-Active'}
                  </Badge>
                </TooltipTrigger>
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

  const columnsToExport = useMemo(() => {
    return table
      .getVisibleFlatColumns()
      .filter((data) =>
        data.columnDef.header !== 'Actions' ? data : undefined
      )
  }, [columnVisibility]) // Only update when column visibility changes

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
        : {
            ...prevFilters,
            search:
              searchQuery?.trim().replace(/\s+/g, ' ') === undefined
                ? ''
                : searchQuery?.trim().replace(/\s+/g, ' '),
            start: 0,
          }
    })
  }

  useEffect(() => {
    if (props.pageName) {
      setWorkerProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName])

  useEffect(() => {
    // Set default visibility based on column configuration
    const initialVisibility: Record<string, boolean> = {}
    defaultColumns.forEach((col) => {
      initialVisibility[col.id] = col.defaultIsVisible
    })
    setColumnVisibility(initialVisibility)
    table.setColumnVisibility(initialVisibility)
  }, [table])

  useEffect(() => {
    const colIds = columnsToExport.map((data) => data.id)
    const headers = columnsToExport.map(
      (data) => data.columnDef.header as string
    )

    setWorkerProviderState((prev) => ({
      ...prev,
      colIds,
      headers,
    }))
  }, [columnsToExport, setWorkerProviderState])
  // const housefulCount = 10

  const handleFilterClick = (status: string) => {
    setFilters((prevFilters: any) => {
      return { ...prevFilters, status_type: status, start: 0 }
    })
  }

  const handleDownload = () => {
    const formatData: (number | string)[][] = workerList.map(
      (item: IFindAllWorkers) => [
        // item.user_id,
        item.name ?? '',
        item.email ?? '',
        item.cellPhone ?? '',
        item.admin_id ? 'Yes' : 'No',
        item.status ? 'Active' : 'Inactive',
        item.created_on
          ? typeof item.created_on === 'string'
            ? item.created_on
            : item.created_on instanceof Date
              ? item.created_on.toISOString()
              : ''
          : '',
      ]
    )

    exportToExcel(exportFileHeaders, formatData, 'Employees Report')
  }

  return (
    <div className="rounded-md bg-white py-3 xs:px-2 md:px-3 shadow-md">
      {/* <Modal isOpen={isModalOpen} onClose={closeModal}>
        <AssignedUsers modalProps={modalProps} />
      </Modal> */}
      <div className=" items-center justify-between my-2 ">
        {/* <div className="flex items-center">
          <div className="relative mr-2"> */}
        <div className="flex items-center my-2 flex-wrap justify-between gap-1 ">
          <div className="flex items-center lg:order-1 xs:order-1  gap-1  xs:justify-center xs:w-full sm:justify-normal sm:w-fit">
            <div className="relative ">
              <button
                onClick={() =>
                  setIsColumnVisibilityOpen(!isColumnVisibilityOpen)
                }
                className="flex items-center justify-center px-2 py-1  bg-gray-200 rounded hover:bg-gray-300 hidden"
                title="Toggle Column Visibility"
              >
                <i className="fa-solid fa-columns text-base"></i>
              </button>

              {isColumnVisibilityOpen && (
                <div className="absolute bg-white border border-gray-200 shadow-lg rounded-md p-4 z-50 w-48">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">
                    Select Columns
                  </h3>

                  {/* Toggle All Checkbox */}
                  <label className="flex items-center space-x-2 cursor-pointer mb-2  border-b-2 border-gray-200 pb-2 ">
                    <input
                      type="checkbox"
                      checked={table.getIsAllColumnsVisible()}
                      onChange={table.getToggleAllColumnsVisibilityHandler()}
                      className="form-checkbox rounded accent-yellow-300"
                    />
                    <span className="text-sm text-gray-600 capitalize">
                      Toggle All
                    </span>
                  </label>

                  {/* Individual Columns */}
                  <div className="flex flex-col space-y-2">
                    {table.getAllColumns().map((column) => (
                      <label
                        key={column.id}
                        className="flex items-center space-x-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={column.getIsVisible()}
                          onChange={column.getToggleVisibilityHandler()}
                          className="form-checkbox rounded accent-yellow-300"
                        />
                        <span className="text-sm text-gray-600 capitalize">
                          {column.id.replace(/_/g, ' ')}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="  font-semibold capitalize">
              <div className="flex rounded-md h-8 items-center font-normal border">
                <Input
                  type={'text'}
                  value={searchQuery}
                  placeholder="Search"
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch('submit')}
                  className="rounded-none border-none bg-transparent"
                />
                <Button
                  onClick={() => handleSearch('submit')}
                  // disabled={filters?.search ? true : false}
                  className={`py-1 px-2 text-black  disabled:pointer-events-auto disabled:cursor-not-allowed border-none outline-none w-8 h-8`}
                >
                  <i className="fa-solid fa-magnifying-glass "></i>{' '}
                </Button>
                {filters?.search && (
                  <Button
                    onClick={() => handleSearch('clear')}
                    className={` py-1 px-3 text-white bg-red-400  disabled:pointer-events-auto disabled:cursor-not-allowed h-8 w-8`}
                  >
                    <i className="fa-solid fa-xmark text-xl"></i>
                  </Button>
                )}
              </div>
            </div>
            <Button
              variant="outline"
              className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600"
              onClick={handleDownload}
            >
              <i className="fa-solid fa-file-export mr-2"></i>
              Export
            </Button>
            {/* <FilterDrawerMUI
              FormSchema={FormSchema}
              DataFromProps={DataProps}
              setDynamicFilters={setDynamicFilters}
              dynamicFilters={dynamicFilters}
              setFilters={setFilters}
              initialFilters={initialFilters}
            /> */}
            <TableFilters
              filterConfig={filterConfig}
              onFilterChange={handleFilterChange}
              initialFilters={filters}
              setFilters={setFilters}
            />
          </div>

          <div className="flex gap-2 flex-grow  md:w-auto h-16 w-48">
            {isFetching ? (
              <StatusCardSkeleton count={3} />
            ) : (
              <>
                <button
                  className="bg-emerald-500 text-white rounded-md p-0 flex flex-col items-center justify-center  h-14 w-32"
                  // onClick={() => handleCountFilter('completed')}
                  onClick={() => handleFilterClick('active')}
                >
                  <div className="text-2xl font-bold">
                    {compliantDataCount?.activeWorkersCount ?? 0}
                  </div>
                  <div className="text-xs">Active</div>
                </button>

                <button
                  className="bg-red-500 text-white rounded-md p-0 flex flex-col items-center justify-center  h-14 w-32"
                  // onClick={() => handleCountFilter('expired')}
                  onClick={() => handleFilterClick('inactive')}
                >
                  <div className="text-2xl font-bold">
                    {compliantDataCount?.inactiveWorkersCount ?? 0}
                  </div>
                  <div className="text-xs">In-Active</div>
                </button>
              </>
            )}
          </div>

          <Link
            to="/admin/employees/add"
            className="lg:order-3 xs:order-2 sm:order-3 xs:w-full md:w-fit xs:flex xs:justify-end "
          >
            <Button className="text-black me-2 p-2 font-mulish text-sm">
              Add Employee
            </Button>
          </Link>
        </div>
        <div className="w-full">
          <DynamicFiltersStateManagement
            dynamicFilters={dynamicFilters}
            setDynamicFilters={setDynamicFilters as any}
            setFilters={setFilters}
          />
        </div>
        <div className="bg-white w-full pb-1 rounded-md">
          {/* table responsive card */}
          <DynamicDataTable
            data={workerList}
            columns={columns}
            loading={isFetching}
            error={isError}
            filters={filters}
            isCard={true}
            onFiltersChange={setFilters}
            // defaultColumns={defaultColumns}
          />

          {/* mobile responsive card */}
          <div className="space-y-4 xs:block md:hidden">
            {isFetching ? (
              <CustomLoader />
            ) : (
              workerList.map((worker) => {
                return (
                  <WorkerCard
                    key={worker.user_id}
                    worker={worker}
                    onEdit={handleNavigate}
                  />
                )
              })
            )}
          </div>

          {/* pagination  */}

          <Pagination
            currentPage={filters.page}
            totalCount={dataCount || 0}
            rowsPerPage={filters.rows}
            onPageChange={handlePagination}
            onRowsChange={(newRows) => {
              const newTotalPages = Math.max(
                1,
                Math.ceil((dataCount ?? 0) / newRows)
              )
              const newPage = Math.min(filters.page, newTotalPages - 1)
              const newStart = Math.max(0, newPage * newRows)

              setFilters((prev) => ({
                ...prev,
                rows: newRows,
                page: newPage,
                start: newStart,
              }))
            }}
          />
        </div>
      </div>
    </div>
  )
}

interface WorkerCardProps {
  worker: IFindAllWorkers
  onEdit?: (userId: number) => void
}

const WorkerCard = ({ worker, onEdit }: WorkerCardProps) => {
  const handleNavigate = (id: number) => {
    if (onEdit) onEdit(id)
  }

  const getInitials = (name: string): string => {
    const nameParts = name.split(' ')
    return nameParts.length >= 2
      ? `${nameParts[0].charAt(0)}${nameParts[1].charAt(0)}`.toUpperCase()
      : name.charAt(0).toUpperCase()
  }

  const formatDate = (dateString?: string): string => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
    })
  }

  const completionPercentage =
    worker.total_courses && worker.total_courses > 0
      ? Math.round(
          ((worker.compliant_courses || 0) / worker.total_courses) * 100
        )
      : 0

  // Determine status styling
  const isActive = worker.status
  // const statusColor = isActive ? "emerald" : "red"
  const borderColor = isActive ? 'border-l-emerald-500' : 'border-l-red-500'

  // Determine completion status
  let completionStatus = 'Not Started'
  let completionIcon = AlertCircle
  let completionColor = 'text-red-500'
  let completionBg = 'bg-red-50'

  if (completionPercentage === 100) {
    completionStatus = 'Completed'
    completionIcon = CheckCircle
    completionColor = 'text-emerald-500'
    completionBg = 'bg-emerald-50'
  } else if (completionPercentage > 0) {
    completionStatus = 'In Progress'
    completionIcon = Clock
    completionColor = 'text-blue-500'
    completionBg = 'bg-blue-50'
  }

  const CompletionIcon = completionIcon

  return (
    <Card
      className={`relative overflow-hidden border-l-4 ${borderColor} hover:shadow-lg transition-all duration-300 bg-white cursor-pointer group shadow-md`}
      onClick={() => handleNavigate(worker.user_id)}
    >
      <CardHeader className="pb-2 pt-3 px-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Avatar className="h-9 w-9 border-2 border-white shadow-sm ring-1 ring-gray-100">
              <AvatarImage
                src={worker.picture || '/placeholder.svg'}
                alt={worker.name}
              />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white text-xs font-semibold">
                {getInitials(worker.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 text-sm leading-tight truncate group-hover:text-blue-600 transition-colors text-wrap">
                {worker.name}
              </h3>
              <div className="flex">
                <Shield className="h-3.5 w-3.5 text-gray-400" />
                <p className="text-xs text-gray-500 truncate">
                  {worker.user_role}
                </p>
              </div>
            </div>
          </div>
          <Badge
            variant="outline"
            className={`${
              isActive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-red-50 text-red-700 border-red-200'
            } text-xs px-2 py-0.5 font-medium`}
          >
            <div
              className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isActive ? 'bg-emerald-500' : 'bg-red-500'}`}
            />
            {isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="px-3 pb-3 space-y-2.5">
        {/* Contact Information */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs">
            <Mail className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
            <span className="text-gray-600 truncate" title={worker.email}>
              {customTruncateHandler(worker.email, 28)}
            </span>
          </div>
          {worker.cellPhone && (
            <div className="flex items-center gap-2 text-xs">
              <Phone className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
              <span className="text-gray-600">{worker.cellPhone}</span>
            </div>
          )}
        </div>

        {/* Course Progress */}
        <div className={`${completionBg} rounded-lg p-2.5 space-y-2`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <CompletionIcon className={`h-3.5 w-3.5 ${completionColor}`} />
              <span className="text-xs font-medium text-gray-700">
                Course Progress
              </span>
            </div>
            <span className="text-xs font-semibold text-gray-800">
              {worker.compliant_courses || 0}/{worker.total_courses || 0}
            </span>
          </div>

          <div className="space-y-1">
            <Progress
              value={completionPercentage}
              className="h-1.5 bg-white/60"
              indicatorColor="bg-primary"
            />
            <div className="flex justify-between items-center">
              <span className={`text-xs font-medium ${completionColor}`}>
                {completionStatus}
              </span>
              {/* <span className="text-xs text-gray-600 font-medium">{completionPercentage}%</span> */}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="flex items-center justify-between pt-1 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center justify-between ">
              <div className="flex items-center gap-1">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className=" p-0 hover:bg-blue-50 hover:text-blue-600 rounded-full"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleNavigate(worker.user_id)
                        }}
                      >
                        {/* <Edit3 className="h-3.5 w-3.5" /> */}
                        <p className=" text-blue-500 hover:text-blue-300 italic underline text-xs font-medium cursor-pointer text-nowrap">
                          Edit Employee
                        </p>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      <p>Edit Employee</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>

              {/* <div className="flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-xs text-gray-600 font-medium truncate max-w-[80px]" title={worker.user_role}>
              {worker.user_role}
            </span>
          </div> */}
            </div>
            {/* <User className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-xs text-gray-500">ID:</span>
            <span className="text-xs font-medium text-gray-700">#{worker.user_id}</span> */}
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-xs text-gray-600">
              {formatDate(
                typeof worker.created_on === 'string'
                  ? worker.created_on
                  : worker.created_on?.toISOString()
              )}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
      </CardContent>
    </Card>
  )
}
