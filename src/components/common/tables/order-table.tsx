import React, { useEffect, useState } from 'react'
import {
  ColumnDef,
  // ColumnFiltersState,
} from '@tanstack/react-table'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'
import { Button } from '../../ui/button'
import {
  customTruncateHandler,
  displayDateNew,
  formatDateTime,
  isValidDate,
} from '../../utils/helper'
import { useAppSelector } from '../../../app/hooks'
import { Input } from '../../ui/input'
import { RootState } from '../../../app/store'
import { useOrdersQuery, useOrderViewQuery } from '../../../app/services/orders'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import DynamicFiltersStateManagement from '../../utils/dynamic-filters-state-management'
import { exportToExcel } from '../../utils/xlsx'
import { DynamicDataTable } from '../../ui/table/table'
import { useSelector } from 'react-redux'
import { Pagination } from '../../ui/table/pagination'
import { Badge } from '../../ui/Badge'
import { Card, CardContent, CardFooter } from '../../ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog'
import {
  Eye,
  UserPlus,
  // RefreshCw,
  User,
  Users,
  DollarSign,
  ShoppingCart,
  BookOpen,
  Loader2,
  ChevronRight,
  AlertCircle,
} from 'lucide-react'
import { Progress } from '../../ui/progress'

export type Resources = {
  order_id: number
  leader_id: number
  order_status: string
  total_price: number
  course_pending: number
  course_progress: number
  seats_bought: number
  user_assigned: number
  course_finished: number

  is_completed: boolean
  order_date: Date
  product_info?: string
  course_details?: string
  full_name?: string
}

const initialFilters: any = {
  first: 0,
  rows: 10,
}
type orderDataTableType = {
  type?: string
  disable?: boolean
}

const optionsSchema = z.object({
  label: z.string().optional(),
  value: z.string().optional(),
})

const FormSchema = z.object({
  status: z.array(optionsSchema).optional(),
  start_date: z.coerce.string().optional().nullable(),
  end_date: z.coerce.string().optional().nullable(),
})
const exportFileHeaders = [
  'Order Id',
  'Total Price',
  'Order Status',
  'Created At',
  'Created By',
  'User Assigned',
  'Seats Bought',
]
export default function OrderDataTable(props: orderDataTableType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { isSidebarOpen } = useSelector((state: RootState) => state.layout)
  const [searchQuery, setSearchQuery] = useState<any>(null)
  const navigate = useNavigate()

  const [filters, setFilters] = useState<any>(initialFilters)
  const [hasMounted, setHasMounted] = useState(false)
  const [isOpenToggle, setIsOpenToggle] = useState(false)
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null)
  const closeModal = () => setIsOpenToggle(false)
  // APi
  const { currentData, refetch, isError, isFetching }: any = useOrdersQuery(
    new URLSearchParams({
      ...filters,
      user_id: loginValue?.id?.toString(),
    }).toString(),
    {
      refetchOnMountOrArgChange: true,
    }
  )
  const {
    isFetching: loadingQuery,
    currentData: orderCourse,
    isErrorOrderCourse,
    error: errorOrderCourse,
  }: any = useOrderViewQuery(selectedOrderId!, {
    skip: !selectedOrderId,
    refetchOnMountOrArgChange: true,
  })
  console.log({ orderCourse })
  const orderData = React.useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? currentData?.response?.data
      : []
  }, [currentData?.response])

  const dataCount = currentData?.response?.count ?? 0
  const columns: ColumnDef<Resources>[] = [
    {
      accessorKey: 'order_id',
      header: 'Order #',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div
                className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden"
                onClick={() =>
                  navigate(`/admin/orders/view/${row?.original.order_id}`)
                }
              >
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full text-blue-600">
                      {row?.original?.order_id}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">{row?.original?.order_id}</p>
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
      accessorKey: 'total_price',
      header: 'Total Price',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden ps-3">
            ${row?.original?.total_price?.toFixed(2)}
          </div>
        )
      },
    },

    {
      accessorKey: 'enroll_date',
      header: 'Created Date',
      cell: ({ row }) => {
        return (
          <div className="flex items-center ps-3 gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {displayDateNew(row?.original?.order_date)}
          </div>
        )
      },
    },
    {
      accessorKey: 'billing_name',
      header: 'Created By',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden capitalize">
            {customTruncateHandler(row?.original.full_name)}
          </div>
        )
      },
    },
    {
      accessorKey: 'seats_bought',
      header: 'Assigned/Bought Seats',
      enableSorting: false,
      cell: ({ row }) => {
        const order = row?.original

        const showSeats = order?.seats_bought > 0

        return (
          <div className="flex items-center ps-16 gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {
              showSeats
                ? `${order?.user_assigned || 0}/${order?.seats_bought || 0}`
                : '' // If no courses, display nothing
            }
          </div>
        )
      },
    },
    {
      accessorKey: 'order_status',
      header: 'Order Status',
      cell: ({ row }) => {
        return (
          <Badge
            className={`w-max flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden capitalize ${
              row.original.order_status === 'completed'
                ? 'bg-emerald-500 hover:bg-emerald-500'
                : ['failed', 'cancelled', 'refunded'].includes(
                      row.original.order_status
                    )
                  ? 'bg-rose-500 hover:bg-rose-500'
                  : 'bg-blue-500 hover:bg-blue-500'
            }`}
          >
            {row?.original?.order_status}
          </Badge>
        )
      },
    },
    {
      header: 'Actions',
      cell: ({ row }) => {
        const order = row?.original
        const showOnlyView =
          (order.user_assigned == order.seats_bought &&
            order.seats_bought == 0) ||
          ['failed', 'cancelled', 'refunded'].includes(order.order_status)
        // Show swap only when seats are fully assigned (for course-based orders)
        // const showSwapOnly =
        //   order?.seats_bought == 0 || order.user_assigned === order.seats_bought
        return (
          !showOnlyView && (
            <div className="flex items-start text-center justify-start gap-3 text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1 cursor-pointer">
                      <span className="text-sm font-medium">
                        {' '}
                        <Button
                          variant="outline"
                          className={` border-gray-400 hover:text-black gap-1 sm:gap-1.5 whitespace-nowrap  transition duration-200 ease-in-out `}
                          onClick={() => {
                            setSelectedOrderId(order.order_id)
                            setIsOpenToggle(true)
                          }}
                        >
                          {/* <Eye className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" /> */}
                          <UserPlus className="h-4 w-4" />
                          <span className="hidden sm:inline">Assign Seats</span>
                        </Button>
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-base font-normal capitalize">
                      Assign Seats
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )
        )
      },
    },
  ]

  function handlePagination(page: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, first: page }))
  }

  useEffect(() => {
    refetch()
  }, [props?.type])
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
  const [dynamicFilters, setDynamicFilters] = useState<
    z.infer<typeof FormSchema>
  >({
    status: [],
    start_date: '',
    end_date: '',
  })

  useEffect(() => {
    if (!hasMounted) {
      setHasMounted(true)
      return
    }
    const obj: any = {
      ...filters,
    }
    obj['status'] = dynamicFilters?.status?.length
      ? JSON.stringify(dynamicFilters.status.map((_) => _.value))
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

  const handleDownload = () => {
    const formatData: (number | string)[][] = orderData.map(
      (item: Resources) => [
        item.order_id,
        item.total_price,
        item.order_status,
        formatDateTime(item.order_date),
        loginValue?.id === item?.leader_id ? loginValue?.full_name : 'unkown',
        item.user_assigned,
        item.seats_bought,
      ]
    )

    exportToExcel(exportFileHeaders, formatData, 'Order Report')
  }

  return (
    <div
      className={`py-2 ${isSidebarOpen ? 'w-full overflow-x-auto' : 'w-full'} bg-white rounded-md px-4 flex flex-col shadow-md`}
    >
      <div className="flex items-center justify-between mt-2">
        <div className=" text-4xl font-semibold capitalize">
          {/* {props?.type ?? "Customers"} */}
        </div>

        <div className="flex items-center justify-end gap-2 mt-3 mb-4">
          <Button
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600"
            onClick={handleDownload}
          >
            <i className="fa-solid fa-file-export mr-2"></i>
            Export
          </Button>
          <div className="flex border  rounded-md h-8 items-center font-normal">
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
      </div>

      <Dialog open={isOpenToggle} onOpenChange={() => closeModal()}>
        <DialogContent className="w-[95vw] max-w-3xl h-[90vh] max-h-[90vh] overflow-hidden flex flex-col mx-auto">
          <DialogHeader className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
            <DialogTitle className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <span className="truncate">Courses in this Order</span>
            </DialogTitle>
            <DialogDescription className="text-sm sm:text-base text-gray-600 mt-1 ml-8 sm:ml-11">
              Select a course to proceed with user enrollment
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-hidden bg-white">
            {/* Loading State */}
            {loadingQuery && (
              <div className="flex items-center justify-center py-12 sm:py-16">
                <div className="text-center space-y-2 sm:space-y-3 px-4">
                  <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 animate-spin mx-auto" />
                  <div className="text-sm sm:text-base text-gray-700 font-medium">
                    Loading courses...
                  </div>
                  <div className="text-xs sm:text-sm text-gray-500">
                    Please wait while we fetch the latest course information
                  </div>
                </div>
              </div>
            )}

            {/* Error State */}
            {isErrorOrderCourse && (
              <div className="flex items-center justify-center py-12 sm:py-16 px-4 sm:px-6">
                <div className="text-center space-y-2 sm:space-y-3 max-w-md">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                    <AlertCircle className="w-6 h-6 sm:w-7 sm:h-7 text-red-600" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-semibold text-red-800">
                      Failed to Load Courses
                    </h3>
                    <p className="text-red-600 text-xs sm:text-sm leading-relaxed">
                      {errorOrderCourse?.message ||
                        'An unexpected error occurred while fetching course data. Please try again.'}
                    </p>
                  </div>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-2 sm:mt-3 px-3 sm:px-4 py-1.5 sm:py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-xs sm:text-sm font-medium"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}

            {/* Course List */}
            {!loadingQuery && !isErrorOrderCourse && (
              <div className="p-3 sm:p-6">
                {orderCourse?.response?.orders?.length > 0 ? (
                  <>
                    <div className="flex items-center gap-2 mb-4 sm:mb-6">
                      <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                      <span className="text-xs sm:text-sm font-medium text-gray-700">
                        {orderCourse.response.orders.length} course
                        {orderCourse.response.orders.length !== 1
                          ? 's'
                          : ''}{' '}
                        available
                      </span>
                    </div>

                    <div className="space-y-3 sm:space-y-4 max-h-[60vh] sm:max-h-[50vh] overflow-y-auto pr-1 sm:pr-2">
                      {orderCourse.response.orders.map((course: any) => {
                        const enrolledUsers =
                          orderCourse?.response?.userData?.filter(
                            (user_course: any) =>
                              user_course.course_id === course.course_id
                          ).length || 0
                        const totalSeats =
                          Number(course.seats_bought) ||
                          Number(course.total_seats) ||
                          0
                        const usedPercentage =
                          totalSeats > 0
                            ? (enrolledUsers / totalSeats) * 100
                            : 0

                        // Determine colors based on usage
                        let borderColor = 'border-l-teal-500'
                        let iconBg = 'bg-teal-500'
                        let progressColor = 'bg-teal-500'

                        if (usedPercentage >= 90) {
                          borderColor = 'border-l-red-500'
                          iconBg = 'bg-red-500'
                          progressColor = 'bg-red-500'
                        } else if (usedPercentage >= 75) {
                          borderColor = 'border-l-orange-500'
                          iconBg = 'bg-orange-500'
                          progressColor = 'bg-orange-500'
                        } else if (usedPercentage > 0) {
                          borderColor = 'border-l-orange-500'
                          iconBg = 'bg-orange-500'
                          progressColor = 'bg-orange-500'
                        }

                        return (
                          course?.course_id && (
                            <div
                              key={course.id}
                              className={`group relative border-l-4 ${borderColor} bg-gray-50 hover:bg-gray-100 active:bg-gray-200 transition-all duration-300 cursor-pointer rounded-r-lg`}
                              onClick={() =>
                                navigate(
                                  `/admin/orders/adduser/${course?.course_id}/${course?.order_id}`
                                )
                              }
                            >
                              {/* Mobile Layout */}
                              <div className="block sm:hidden p-3">
                                <div className="flex items-start gap-3 mb-3">
                                  <div
                                    className={`w-8 h-8 ${iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}
                                  >
                                    <BookOpen className="w-4 h-4 text-white" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="font-medium text-blue-600 text-sm leading-tight line-clamp-2">
                                      {course.course_name}
                                    </h3>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                                </div>

                                {/* Mobile Progress Section */}
                                <div className="ml-11">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs text-gray-600 font-medium">
                                      Seats Usage
                                    </span>
                                    <span className="text-xs font-bold text-gray-900">
                                      {enrolledUsers} / {totalSeats}
                                    </span>
                                  </div>
                                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full ${progressColor} transition-all duration-300`}
                                      style={{
                                        width: `${Math.min(usedPercentage, 100)}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Desktop Layout */}
                              <div className="hidden sm:block">
                                <div className="flex items-center justify-between p-4">
                                  {/* Left Section - Icon and Course Name */}
                                  <div className="flex items-center gap-4 flex-1">
                                    <div
                                      className={`w-10 h-10 ${iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}
                                    >
                                      <BookOpen className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h3 className="font-medium text-blue-600 hover:text-blue-700 transition-colors duration-200 text-base leading-tight">
                                        {course.course_name}
                                      </h3>
                                    </div>
                                  </div>

                                  {/* Right Section - Progress */}
                                  <div className="flex items-center gap-6">
                                    {/* Seats Usage Section */}
                                    <div className="text-right min-w-[120px]">
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm text-gray-600 font-medium">
                                          Seats Usage
                                        </span>
                                        <span className="text-sm font-bold text-gray-900">
                                          {enrolledUsers} / {totalSeats}
                                        </span>
                                      </div>
                                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                          className={`h-full ${progressColor} transition-all duration-300`}
                                          style={{
                                            width: `${Math.min(usedPercentage, 100)}%`,
                                          }}
                                        />
                                      </div>
                                    </div>

                                    {/* Arrow Icon */}
                                    <div className="flex items-center">
                                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors duration-200" />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        )
                      })}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center py-12 sm:py-16">
                    <div className="text-center space-y-2 sm:space-y-3 max-w-md px-4">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                        <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                          No Courses Available
                        </h3>
                        <p className="text-gray-500 leading-relaxed text-sm sm:text-base">
                          There are currently no courses available for
                          enrollment. Please check back later or contact
                          administration.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Enhanced Footer */}
          {!loadingQuery && orderCourse?.response?.orders?.length > 0 && (
            <div className="border-t border-gray-100 px-4 sm:px-6 py-2 sm:py-3 bg-gray-50">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                  <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                  <span>Click on a course to proceed with enrollment</span>
                </div>
                <button
                  onClick={() => closeModal()}
                  className="px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 active:bg-gray-200 rounded-lg transition-colors duration-200 min-h-[32px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <DynamicFiltersStateManagement
        dynamicFilters={dynamicFilters}
        setDynamicFilters={setDynamicFilters as any}
        setFilters={setFilters}
      />
      <DynamicDataTable
        data={orderData}
        columns={columns}
        loading={isFetching}
        error={isError}
        filters={filters}
        isCard={true}
        onFiltersChange={setFilters}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orderData.map((order: any) => (
          <OrderCard
            key={order.order_id}
            order={order}
            loginValue={loginValue}
            displayDateNew={displayDateNew}
            setIsOpenToggle={setIsOpenToggle}
            setSelectedOrderId={setSelectedOrderId}
          />
        ))}
      </div>

      <Pagination
        currentPage={filters.first}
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

          setFilters((prev: typeof filters) => ({
            ...prev,
            rows: newRows,
            page: newPage,
            start: newStart,
          }))
        }}
      />
    </div>
  )
}
interface OrderCardProps {
  order: {
    order_id: string
    total_price: number
    order_date: string
    leader_id: number
    user_assigned: number
    seats_bought: number
    course_finished: number
    order_status: string
    course_progress: number
    course_pending: number
  }
  loginValue: {
    id: number
    full_name: string
  }
  displayDateNew: (date: string) => string
  setIsOpenToggle: React.Dispatch<React.SetStateAction<boolean>>
  setSelectedOrderId: React.Dispatch<React.SetStateAction<number | null>>
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  loginValue,
  displayDateNew,
  setIsOpenToggle,
  setSelectedOrderId,
}) => {
  const isCompleted = order.order_status === 'completed'
  const statusColor = isCompleted ? 'emerald' : 'rose'
  const assignmentPercentage =
    order.seats_bought > 0
      ? (order.user_assigned / order.seats_bought) * 100
      : 0

  return (
    <Card className="overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 bg-white md:hidden group relative">
      <div
        className={`h-full w-1 bg-${statusColor}-500 transition-all duration-300 group-hover:h-2 absolute`}
      />

      <CardContent className="px-5 py-2 space-y-2">
        {/* Header with Order ID and Status */}
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-full bg-${statusColor}-50 text-${statusColor}-600 transition-all duration-200 group-hover:scale-110`}
            >
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      to={`/admin/orders/view/${order.order_id}`}
                      className="font-medium text-gray-900 hover:text-primary transition-colors text-sm"
                    >
                      Order #{order.order_id}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{order.order_id}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <p className="text-xs text-gray-500 mt-0.5">
                {displayDateNew(order.order_date)}
              </p>
            </div>
          </div>

          <Badge
            className={`bg-${statusColor}-100 text-${statusColor}-800 hover:bg-${statusColor}-100 capitalize font-medium px-2.5 py-1`}
          >
            {order.order_status}
          </Badge>
        </div>
        <hr />
        {/* Divider */}
        {/* <div className="border-t border-gray-100" /> */}

        {/* Order Details */}
        <div className="grid grid-cols-2 gap-5">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1.5 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" /> Created By
            </span>
            <span className="text-sm font-medium capitalize text-gray-800">
              {loginValue?.id === order?.leader_id
                ? loginValue?.full_name
                : 'Unknown'}
            </span>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-xs text-gray-500 mb-1.5 flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5" /> Price
            </span>
            <span className="text-sm font-medium text-gray-800">
              ${order.total_price.toFixed(2)}
            </span>
          </div>
        </div>

        {/* User Assignment Progress */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Users Assigned
            </span>
            <span className="text-xs font-semibold">
              {order.user_assigned} / {order.seats_bought}
            </span>
          </div>
          <Progress
            value={assignmentPercentage}
            className="h-2 bg-gray-200"
            indicatorColor={`bg-${statusColor}-500`}
          />
        </div>
      </CardContent>

      <CardFooter className="bg-gray-50 px-5 py-3.5 border-t border-gray-100 flex justify-end gap-2 p-0">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to={`/admin/orders/view/${order.order_id}`}
                className={`p-2 rounded-full bg-gray-100 hover:bg-${statusColor}-100 hover:text-${statusColor}-600 transition-colors`}
              >
                <Eye className="h-4 w-4" />
              </Link>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm">View Order</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              {/* <Link
                to={`/admin/orders/adduser/${order.order_id}`}
                className={`p-2 rounded-full bg-gray-100 hover:bg-${statusColor}-100 hover:text-${statusColor}-600 transition-colors`}
              > */}
              <div
                className={`p-2 rounded-full bg-gray-100 hover:bg-${statusColor}-100 hover:text-${statusColor}-600 transition-colors`}
                onClick={() => {
                  setSelectedOrderId(+order?.order_id)
                  setIsOpenToggle(true)
                }}
              >
                <UserPlus className="h-4 w-4" />
              </div>
              {/* </Link> */}
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm">Add User</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {/* 
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to={`/admin/orders/swapuser/${order.order_id}`}
                className={`p-2 rounded-full bg-gray-100 hover:bg-${statusColor}-100 hover:text-${statusColor}-600 transition-colors`}
              >
                <RefreshCw className="h-4 w-4" />
              </Link>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-sm">Swap User</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider> */}
      </CardFooter>
    </Card>
  )
}
