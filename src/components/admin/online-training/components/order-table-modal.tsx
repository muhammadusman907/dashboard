import { useMemo } from 'react'
import { DynamicDataTable } from '../../../ui/table/table'
import type { ColumnDef } from '@tanstack/react-table'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../../ui/Badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import { Link } from 'react-router-dom'
import { RefreshCw, Table, UserPlus } from 'lucide-react'
import { HiOutlineSwitchHorizontal } from 'react-icons/hi'

export type OrderType = {
  order_id: number
  leader_id: number
  order_date: string
  order_status: string
  course_id: number
  total_price: number
  course_pending: number
  course_progress: number
  course_finished: number
  unit_price: number
  is_completed: boolean | null
  completion: number | null
  expire_date: string | null
  certificate_expire_on: string | null
  status: string | null
  certificate_url: string | null
  hours: number
  seats_bought: number
  user_assigned: number
}

export const OrderTableModal = ({
  orders,
  isFetching,
  isError,
  filters,
}: {
  orders: OrderType[]
  isFetching: boolean
  isError: boolean
  filters: any
}) => {
  const navigate = useNavigate()

  const createOrderColumns = (): ColumnDef<OrderType, any>[] => {
    return [
      {
        id: 'order_id',
        accessorKey: 'order_id',
        header: 'Order ID',
        cell: ({ row }) => (
          <div
            className="font-medium cursor-pointer"
            onClick={() =>
              navigate(`/admin/orders/view/${row?.original?.order_id}`)
            }
          >
            {row.original.order_id}
          </div>
        ),
      },
      {
        id: 'order_date',
        accessorKey: 'order_date',
        header: 'Order Date',
        cell: ({ row }) => (
          <div>{new Date(row.original.order_date).toLocaleDateString()}</div>
        ),
      },
      {
        id: 'seats_bought',
        accessorKey: 'seats_bought',
        header: 'Seats Bought',
        cell: ({ row }) => (
          <div className="ps-10">{row.original.seats_bought}</div>
        ),
      },
      {
        id: 'user_assigned',
        accessorKey: 'user_assigned',
        header: 'Users Assigned',
        cell: ({ row }) => (
          <div className="ps-10">{row.original.user_assigned}</div>
        ),
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
        sortingFn: (rowA, rowB) => {
          const getStatusText = (row: any) => {
            const isExpired = row.original.order_date
              ? new Date(row.original.order_date).getTime() +
                  365 * 24 * 60 * 60 * 1000 <
                new Date().getTime()
              : false

            if (isExpired) return 'Inactive'

            if (
              Number(row.original.seats_bought) -
                Number(row.original.user_assigned) <=
              0
            ) {
              return 'House Full'
            }

            return 'Available'
          }

          const statusA = getStatusText(rowA)
          const statusB = getStatusText(rowB)

          return statusA.localeCompare(statusB)
        },
        cell: ({ row }) => {
          const isExpired = row.original.order_date
            ? new Date(row.original.order_date).getTime() +
                365 * 24 * 60 * 60 * 1000 <
              new Date().getTime()
            : false

          let statusBadge = 'bg-emerald-500 hover:bg-emerald-500'
          let statusText = 'Available'

          if (
            Number(row.original.seats_bought) -
              Number(row.original.user_assigned) <=
            0
          ) {
            statusBadge = 'bg-orange-500 hover:bg-orange-500'
            statusText = 'House Full'
          }

          if (isExpired) {
            statusBadge = 'bg-red-500 hover:bg-red-500'
            statusText = 'Inactive'
          }

          return (
            <Badge className={`${statusBadge} text-white `}>{statusText}</Badge>
          )
        },
      },
      {
        header: 'Actions',
        cell: ({ row }) => {
          const isExpired = row.original.order_date
            ? new Date(row.original.order_date).getTime() +
                365 * 24 * 60 * 60 * 1000 <
              new Date().getTime()
            : false
          const seatFull =
            row.original.seats_bought === row.original.user_assigned
              ? true
              : false
          return (
            <div className="flex items-center gap-3">
              {/* Add User */}
              {!isExpired ? (
                <>
                  {!seatFull && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to={`/admin/courses/adduser/${row.original.order_id}?course_id=${row?.original?.course_id}`}
                          >
                            <UserPlus className="h-4 w-4" />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent className="">
                          <p>Add User</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}

                  {/* Swap User */}
                  {row.original.user_assigned > 0 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            to={`/admin/courses/swapuser/${row.original.order_id}`}
                          >
                            <HiOutlineSwitchHorizontal className="h-4 w-4" />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent className="">
                          <p>Swap User</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}

                  {/* Certificates */}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          to={`/admin/courses/${row.original.course_id}/${row.original.order_id}`}
                        >
                          <Table className="h-4 w-4" />
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent className="">
                        <p>Order/Course details</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </>
              ) : (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <RefreshCw className="h-4 w-4 cursor-pointer" />
                    </TooltipTrigger>
                    <TooltipContent className="">
                      <p>Re-Order</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          )
        },
      },
    ]
  }

  const columns = useMemo(() => createOrderColumns(), [])

  return (
    <>
      {' '}
      <DynamicDataTable
        data={orders}
        columns={columns}
        loading={isFetching}
        error={isError}
        filters={filters}
        isCard={true}
      />
      <div className="overflow-auto pb-24 md:hidden ">
        {orders.map((order) => (
          <OrderCard key={order.order_id} order={order} />
        ))}
      </div>
    </>
  )
}

import { Card, CardContent, CardHeader } from '../../../ui/card'
import { Eye, Calendar, Users } from 'lucide-react'
import { Progress } from '../../../ui/progress'
import { Button } from '../../../ui/button'

const OrderCard = ({ order }: { order: OrderType }) => {
  const isExpired = order.order_date
    ? new Date(order.order_date).getTime() + 365 * 24 * 60 * 60 * 1000 <
      new Date().getTime()
    : false

  const seatsFull = order.seats_bought === order.user_assigned
  const availableSeats = order.seats_bought - order.user_assigned
  const progressPercentage = (order.user_assigned / order.seats_bought) * 100

  // Determine status
  let status = 'Available'
  let statusColor = 'bg-emerald-500'
  let borderColor = 'border-l-emerald-500'

  if (isExpired) {
    status = 'Inactive'
    statusColor = 'bg-red-500'
    borderColor = 'border-l-red-500'
  } else if (seatsFull) {
    status = 'House Full'
    statusColor = 'bg-orange-500'
    borderColor = 'border-l-orange-500'
  } else if (status === 'Available') {
    borderColor = 'border-l-emerald-500'
  }
  const navigate = useNavigate()

  const handleOrderClick = () => {
    navigate(`/admin/orders/view/${order.order_id}`)
    console.log(`Navigate to order: ${order.order_id}`)
  }

  const handleAddUser = () => {
    navigate(
      `/admin/courses/adduser/${order.order_id}?course_id=${order?.course_id}`
    )
    console.log(`Add user to order: ${order.order_id}`)
  }

  const handleSwapUser = () => {
    navigate(`/admin/courses/swapuser/${order.order_id}`)
    console.log(`Swap user in order: ${order.order_id}`)
  }

  const handleViewDetails = () => {
    navigate(`/admin/courses/${order.course_id}/${order.order_id}`)
    console.log(`View details for order: ${order.order_id}`)
  }

  return (
    <Card
      className={`relative overflow-hidden border-l-4 ${borderColor} hover:shadow-lg transition-all duration-200 bg-white mb-2`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="font-semibold text-lg cursor-pointer hover:text-blue-600 transition-colors"
              onClick={handleOrderClick}
            >
              Order {order.order_id}
            </div>
          </div>
          <Badge
            className={`${statusColor} hover:${statusColor} text-white text-xs px-2 py-1`}
          >
            {status}
          </Badge>
        </div>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {new Date(order.order_date).toLocaleDateString()}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Users Assigned Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>Users Assigned</span>
            </div>
            <div className="font-medium text-sm">
              {order.user_assigned}/{order.seats_bought}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <Progress
              value={progressPercentage}
              indicatorColor="bg-yellow-500"
              className="h-2"
            />
            <div className="text-xs text-muted-foreground text-right">
              {availableSeats} seats available
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-3">
            {!isExpired ? (
              <>
                {/* Add User */}
                {!seatsFull && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
                          onClick={handleAddUser}
                        >
                          <UserPlus className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Add User</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}

                {/* Swap User */}
                {order.user_assigned > 0 && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 hover:bg-orange-50 hover:text-orange-600"
                          onClick={handleSwapUser}
                        >
                          <HiOutlineSwitchHorizontal className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Swap User</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </>
            ) : (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 hover:bg-green-50 hover:text-green-600"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Re-Order</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* View Details */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-gray-50"
                    onClick={handleViewDetails}
                  >
                    <Table className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Order/Course details</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* View Order */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-gray-50"
                    onClick={handleOrderClick}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Order</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
