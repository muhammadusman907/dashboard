import React, { useMemo, useState } from 'react'
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Link, useParams } from 'react-router-dom'
import type { RootState } from '../../../../app/store'
import { useAppSelector } from '../../../../app/hooks'
import { useReportActivityStateContext } from '../../reports/activity-state-context'
import { useGetAllUserReportsQuery } from '../../../../app/services/reports'
import type { IGetAllUserReportsData } from '../../../../app/types'
import { displayDateNew, secondsToHMS } from '../../../utils/helper'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import { Button } from '../../../ui/button'
import { Badge } from '../../../ui/Badge'
import { exportToExcel } from '../../../utils/xlsx'
import { StripePaymentModal } from '../../../common/stripe/stripe-payment-modal'
import { Download, Plus, UserPlus } from 'lucide-react'
import { HiOutlineSwitchHorizontal } from 'react-icons/hi'

import StatusCardSkeleton from '../../../ui/loader/count-loader'
import TableSkeleton from '../../../ui/loader/table-loader'

const { VITE_AWS_CERTIFICATE_BASE_URL } = import.meta.env
// const VITE_ADD_CART_API_URL = import.meta.env.VITE_ADD_CART_API_URL
// const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL

export const exportTrainingListFileHeaders = [
  'Employee',
  'Enrollment Date',
  'Time Spent',
  'Completion Date',
  'Progress',
  'Exam Score',
]

export default function EnrolledCourseUsers() {
  const { id, order_id } = useParams()

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [filters, setFilters] = React.useState({
    status_type: '',
  })

  // Add this inside your CourseDataTable component
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<{
    courseId: number
    courseName: string
    price: number
  } | null>(null)

  const { currentData, isLoading, isError, isFetching, refetch } =
    useGetAllUserReportsQuery(
      {
        user_id: loginValue?.id,
        course_id: Number(id),
        ...(order_id ? { order_id: Number(order_id) } : {}),
        ...filters,
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )

  const { setReportActivityContext } = useReportActivityStateContext()

  const userProgressData = React.useMemo(() => {
    return Array.isArray(currentData?.response?.userOrders)
      ? currentData.response.userOrders
      : []
  }, [currentData?.response])

  // Calculate status counts
  const statusCounts = useMemo(() => {
    const counts = {
      Pending: currentData?.response?.employeesOfCourseCount?.pending_courses,
      'In-Progress':
        currentData?.response?.employeesOfCourseCount?.in_progress_courses,
      Completed:
        currentData?.response?.employeesOfCourseCount?.completed_courses,
      Expired: currentData?.response?.employeesOfCourseCount?.expired_courses,
    }

    return counts
  }, [userProgressData])

  // Calculate overall progress
  const overallProgress = useMemo(() => {
    if (userProgressData.length === 0) return 0
    const totalCompletion = userProgressData.reduce(
      (sum, user) => sum + Number(user.completion || 0),
      0
    )
    return Math.round(totalCompletion / userProgressData.length)
  }, [userProgressData])

  // const handleRenewCertificate = async (
  //   course_id?: number,
  //   course_price?: number
  // ) => {
  //   try {
  //     const deleteCart = await fetch(
  //       `${VITE_ADD_CART_API_URL}delete_bulk_cart`,
  //       {
  //         method: 'POST',
  //         headers: {
  //           Accept: 'application/json',
  //           'Content-Type': 'application/json',
  //         },
  //         body: JSON.stringify({
  //           session_id: loginValue.session_id,
  //         }),
  //       }
  //     )

  //     console.log(deleteCart)
  //     const response = await fetch(`${VITE_ADD_CART_API_URL}add_cart`, {
  //       method: 'POST',
  //       headers: {
  //         Accept: 'application/json',
  //         'Content-Type': 'application/json',
  //       },
  //       // Cookies.get('_hazwoper_cart')
  //       body: JSON.stringify({
  //         session_id: loginValue.session_id,
  //         course_id: course_id,
  //         price: course_price,
  //         qnty: 1,
  //         product_id: 0,
  //       }),
  //     })

  //     if (!response.ok) {
  //       throw new Error(`Failed to add course to cart: ${response.statusText}`)
  //     }

  //     // Navigate to the online-training page with an absolute path
  //     return (window.location.href = `${VITE_HAZWOPER_URL}checkout`) // Ensure `VITE_HAZWOPER_URL` ends with `/`
  //   } catch (error) {
  //     console.error('Error in handleRenewCertificate:', error) // Log the error
  //     return error
  //   }
  // }

  const handleRenewCertificate = async (
    courseId?: number,
    coursePrice?: number
  ) => {
    // Find the course details
    const course = userProgressData.find((c: any) => c.course_id === courseId)
    if (!course) return

    // Get price from first order or use default
    const price = coursePrice || 0

    // Set the selected course for the payment modal
    setSelectedCourse({
      courseId: courseId || 0,
      courseName: course.course_name,
      price: price,
    })

    // Open the payment modal
    setPaymentModalOpen(true)
  }

  const columns: ColumnDef<IGetAllUserReportsData>[] = useMemo(
    () => [
      {
        accessorKey: 'full_name',
        header: 'Employee',
        cell: ({ row }) => (
          <div className="font-medium">
            <Link
              to={`/admin/courses/${id}/user-activity?user_id=${row?.original?.user_id}&cid=${row?.original?.course_id}&ucid=${row?.original?.user_course_id}`}
              onClick={() =>
                setReportActivityContext({
                  course: {
                    userName: row.original.full_name,
                    courseName: row.original.course_name,
                    certificate: row.original.certificate_url,
                    status: row.original.status,
                    startDate: row.original.start_time,
                    endDate: row.original.completion_date,
                    completionPercentage: row.original.completion,
                  },
                })
              }
              className="hover:text-blue-600"
            >
              {row?.original?.full_name}
            </Link>
          </div>
        ),
      },
      {
        accessorKey: 'enroll_date',
        header: 'Enrollment Date',
        cell: ({ row }) => (
          <div>{displayDateNew(row?.original?.enroll_date)}</div>
        ),
      },
      {
        accessorKey: 'time_spent',
        header: 'Time Spent',
        cell: ({ row }) => {
          // Simulate time spent based on completion percentage
          return <div>{secondsToHMS(+row?.original?.completion_time)}</div>
        },
      },
      {
        accessorKey: 'completion_date',
        header: 'Completion Date',
        cell: ({ row }) => (
          <div>
            {row.original.completion_date
              ? displayDateNew(row.original.completion_date)
              : 'N/A'}
          </div>
        ),
      },
      {
        accessorKey: 'completion',
        header: 'Progress',
        cell: ({ row }) => {
          const status = row.original.status.toLowerCase()
          const completion = Number(row.original.completion || 0)

          if (status === 'not started') {
            return (
              <Badge className="bg-blue-500 hover:bg-blue-600 capitalize">
                Pending
              </Badge>
            )
          } else if (
            status === 'complete' &&
            !(
              row.original.certificate_expire_on !== null &&
              new Date(row.original.certificate_expire_on).getTime() <
                new Date().getTime()
            )
          ) {
            return (
              <Badge className="bg-emerald-500 hover:bg-emerald-600 capitalize">
                Complete
              </Badge>
            )
          } else if (
            row.original.certificate_expire_on !== null &&
            new Date(row.original.certificate_expire_on).getTime() <
              new Date().getTime()
          ) {
            return (
              <Badge className="bg-red-500 hover:bg-red-600 capitalize">
                Expired
              </Badge>
            )
          } else if (status === 'exam pending') {
            return (
              <Badge className="bg-amber-500 hover:bg-amber-600 capitalize">
                Exam Pending
              </Badge>
            )
          } else {
            return (
              <div className="w-full space-y-1">
                <div className="text-center">{completion}%</div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-yellow-400 h-2.5 rounded-full"
                    style={{ width: `${completion}%` }}
                  ></div>
                </div>
              </div>
            )
          }
        },
      },
      {
        accessorKey: 'exam_score',
        header: 'Exam Score',
        cell: ({ row }) => {
          return (
            <div>
              {row.original.exam_score ? `${row.original.exam_score} %` : ''}
            </div>
          )
        },
      },
      {
        accessorKey: 'actions',
        header: 'Action',
        cell: ({ row }) => {
          const status = row.original.status.toLowerCase()

          return (
            <div className="flex space-x-2">
              {status !== 'complete' &&
                +row.original.completion < 100 &&
                order_id && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          to={`/admin/courses/swapuser/${row?.original.order_id}?userId=${row?.original.user_id}`}
                          className="text-black"
                        >
                          <HiOutlineSwitchHorizontal className="w-5 h-5" />

                          {/* <i className="fa-solid fa-arrows-left-right"></i> */}
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent className="">
                        <p>Swap User</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              {status === 'complete' &&
                row.original.certificate_url != null && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          className="text-blue-500 underline font-medium"
                          to={`${VITE_AWS_CERTIFICATE_BASE_URL}${row?.original.certificate_url}`}
                          target="blank"
                        >
                          {/* <i className="fa-solid fa-certificate"></i> */}
                          <p>View Certificate</p>
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent className="">
                        <p>View Certificate of this employee</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}

              {/* {row.original.certificate_expire_on !== null &&
                new Date(row.original.certificate_expire_on).getTime() <
                  new Date().getTime() && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          className="text-blue-500 hover:text-blue-700"
                          onClick={() =>
                            handleRenewCertificate(row.original.course_id)
                          }
                        >
                          <i className="fa-solid fa-rotate"></i>
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="text-black">
                        <p>Renew</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )} */}
            </div>
          )
        },
      },
    ],
    [id, setReportActivityContext]
  )

  const table = useReactTable({
    data: userProgressData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  if (isLoading) {
    return (
      <div className="w-full p-8 text-2xl text-center flex flex-col gap-2 items-center justify-center bg-white rounded-md">
        <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
        <span>Loading...</span>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="w-full p-8 text-xl text-center bg-white rounded-md">
        No Data Found
      </div>
    )
  }

  const handleDownload = () => {
    const formatData = userProgressData.map((course) => [
      course.full_name,
      displayDateNew(course.enroll_date),
      secondsToHMS(+course.completion_time),
      course.completion_date,
      course.completion === 100
        ? 'Complete'
        : course.completion === 0
          ? 'Pending'
          : `${course.completion}%`,
      course.exam_score,
    ])

    exportToExcel(
      exportTrainingListFileHeaders,
      formatData,
      'My Library Report'
    )
  }
  const handleCountFilter = (status: string) => {
    setFilters((prevFilters: any) => {
      return { ...prevFilters, status_type: status }
    })
  }

  return (
    <div className="w-full space-y-4">
      {/* Course Title and Status Cards in one line */}
      <div className="bg-white rounded-md md:p-4 border border-gray-200">
        <div className="flex flex-wrap  md:flex-row gap-4 items-start justify-center  md:justify-between w-full ">
          <div className="border rounded-md p-3 bg-blue-50 border-blue-200 text-blue-800 w-full md:max-w-[45%]">
            <h1 className="font-bold text-lg">
              {currentData?.response?.course_name}
            </h1>
          </div>
          <div className="flex gap-2 flex-grow justify-center md:justify-end md:max-w-[50%]">
            {isFetching ? (
              <div className="w-full">
                <StatusCardSkeleton count={3} />
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => handleCountFilter('not started')}
                  className="bg-blue-500 text-white rounded-md p-2 flex flex-col items-center justify-center w-20 h-16 md:w-32 md:h-16 "
                >
                  <div className="text-2xl font-bold">
                    {statusCounts.Pending ?? 0}
                  </div>
                  <div className="text-xs">Pending</div>
                </button>

                <button
                  onClick={() => handleCountFilter('progress')}
                  className="bg-yellow-500 text-white rounded-md p-2 flex flex-col items-center justify-center  w-20 h-16 md:w-32 md:h-16 "
                >
                  <div className="text-2xl font-bold">
                    {statusCounts['In-Progress']}
                  </div>
                  <div className="text-xs">In-Progress</div>
                </button>

                <button
                  onClick={() => handleCountFilter('completed')}
                  className="bg-emerald-500 text-white rounded-md p-2 flex flex-col items-center justify-center  w-20 h-16 md:w-32 md:h-16 "
                >
                  <div className="text-2xl font-bold">
                    {statusCounts.Completed}
                  </div>
                  <div className="text-xs">Completed</div>
                </button>

                <button
                  onClick={() => handleCountFilter('expired')}
                  className="bg-red-500 text-white rounded-md p-2 flex flex-col items-center justify-center  w-20 h-16 md:w-32 md:h-16 "
                >
                  <div className="text-2xl font-bold">
                    {statusCounts.Expired}
                  </div>
                  <div className="text-xs">Expired</div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enrollment Progress and Actions */}
      <div className="bg-white rounded-md p-4 border border-gray-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3 w-full md:w-1/2">
            <i className="fa-solid fa-user-group text-blue-500 text-xl"></i>
            <span className="font-medium text-gray-700">
              Enrollment Progress
            </span>
            <div className="w-full max-w-xs bg-gray-200 rounded-full h-3 relative">
              <div
                className="bg-emerald-500 h-2.5 rounded-full"
                style={{ width: `${overallProgress}%` }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-semibold text-gray-700 drop-shadow-sm">
                    {Math.round(overallProgress || 0)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            {order_id && (
              <Button
                className="bg-blue-600 hover:bg-blue-700 text-white"
                size="sm"
              >
                <Link
                  to={`/admin/courses/adduser/${order_id}`}
                  className="flex items-center"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Assign
                </Link>
              </Button>
            )}

            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              size="sm"
              onClick={() =>
                handleRenewCertificate(
                  userProgressData[0]?.course_id,
                  userProgressData[0]?.price
                )
              }
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Seats
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="border-slate-700 text-slate-700 hover:bg-slate-50 hover:text-slate-900 text-sm"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {selectedCourse && (
        <StripePaymentModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          courseId={selectedCourse.courseId}
          courseName={selectedCourse.courseName}
          initialPrice={selectedCourse.price}
          userId={Number(loginValue?.id)}
          refetch={refetch}
        />
      )}

      {/* Users Table */}
      <div className="bg-white rounded-md p-4 border border-gray-200 overflow-x-auto">
        {isFetching ? (
          <TableSkeleton />
        ) : (
          <Table>
            <TableHeader className="bg-gray-100">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="font-semibold text-gray-700"
                    >
                      {header.isPlaceholder ? null : (
                        <div className="flex items-center">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                        </div>
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="border-b hover:bg-gray-50">
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-3">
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
                    No enrolled users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}
