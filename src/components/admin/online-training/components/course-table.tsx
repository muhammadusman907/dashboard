import { useEffect, useMemo, useState } from 'react'
// import { type ColumnDef } from '@tanstack/react-table'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'

import { Button } from '../../../ui/button'
import { ScrollArea } from '../../../ui/scroll-area'
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from '../../../ui/accordion'

// import { displayDateNew } from '../../../utils/helper'
import { useMyCoursesQuery } from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import { Input } from '../../../ui/input'
import type { RootState } from '../../../../app/store'
import { useOnlineTrainingStateContext } from './state-management/online-training-state-context'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../../../ui/Badge'
import { exportToExcel } from '../../../utils/xlsx'
// import { DynamicDataTable } from '../../../ui/table/table'
import { Progress } from '../../../ui/progress'

import {
  BookOpen,
  // Calendar,
  Plus,
  // RefreshCw,
  // Table,
  // TableProperties,
  UserPlus,
  Users,
} from 'lucide-react'
import { Card, CardContent } from '../../../ui/card'
import { AccordionSkeleton } from './../../../ui/loader/accordian-loader'
// import { PiUserSwitchFill } from "react-icons/pi";
// import { HiOutlineSwitchHorizontal } from 'react-icons/hi'

// const VITE_ADD_CART_API_URL = import.meta.env.VITE_ADD_CART_API_URL
// const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL
// import StatusCardSkeleton from './../../../ui/loader/count-loader'
import { StripePaymentModal } from '../../../common/stripe/stripe-payment-modal'
import { OrderTableModal } from './order-table-modal'
// import { Switch } from '../../../ui/switch'
// import { Label } from '../../../ui/label'

// const VITE_ADD_CART_API_URL = import.meta.env.VITE_ADD_CART_API_URL
// const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL

export type CourseType = {
  course_id: number
  course_name: string
  total_seats: number
  availed_seats: number
  hours: number
  price: number
}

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

const initialFilters = {
  first: 0,
  rows: 100,
}

type courseDataTableType = {
  pageName: string
  disable?: boolean
}

export const exportTrainingListFileHeaders = [
  'Course Name',
  'Duration',
  'Total Seats',
  'Seats Available',
]

export type Resources = {
  name: string
  title: string
  hours: number
  quantity: number
  total_count: number
  total_progress: number
  total_completed: number
}

export default function CourseDataTable(props: courseDataTableType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { setOnlineTrainingProviderState } = useOnlineTrainingStateContext()

  // Add this inside your CourseDataTable component
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [orderModalOpen, setOrderModalOpen] = useState(false)
  // const [showInactive, setShowInactive] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<{
    courseId: number
    courseName: string
    price: number
    orders?: any
  } | null>(null)

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [filters, setFilters] = useState<any>(initialFilters)
  const navigate = useNavigate()
  // const navigate = useNavigate()
  // API
  const { currentData, isLoading, isError, isFetching, refetch }: any =
    useMyCoursesQuery(
      {
        ...filters,
        user_id: Number(loginValue?.id),
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )

  const courseData = useMemo(() => {
    if (
      currentData?.response?.data &&
      Array.isArray(currentData.response.data)
    ) {
      return currentData.response.data
    }
    return []
  }, [currentData?.response, setOnlineTrainingProviderState])

  useEffect(() => {
    if (
      currentData?.response?.data &&
      Array.isArray(currentData.response.data)
    ) {
      setOnlineTrainingProviderState((prev) => ({
        ...prev,
        trainingList: currentData.response.data,
      }))
    }
  }, [currentData?.response, setOnlineTrainingProviderState])

  // Replace your existing handleRenewCertificate function with this:
  const handleRenewCertificate = async (course: CourseType) => {
    // Find the course details
    if (!course || !course.course_id) return

    // Get price from first order or use default
    const price = course?.price || 0

    // Set the selected course for the payment modal
    setSelectedCourse({
      courseId: course.course_id || 0,
      courseName: course.course_name,
      price: price,
    })

    // Open the payment modal
    setPaymentModalOpen(true)
  }

  useEffect(() => {
    if (props.pageName) {
      setOnlineTrainingProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName, setOnlineTrainingProviderState])

  const handleSearch = (type: string) => {
    setFilters((prevFilters: any) => {
      const { search, ...rest } = prevFilters
      console.log('searching', search)

      if (type == 'clear') setSearchQuery('')

      return type == 'clear'
        ? { ...rest }
        : {
            ...prevFilters,
            search:
              searchQuery?.trim().replace(/\s+/g, ' ') === undefined
                ? ''
                : searchQuery?.trim().replace(/\s+/g, ' '),
          }
    })
  }

  const handleDownload = () => {
    const formatData = courseData.map((course: CourseType) => {
      const availed_seats =
        Number(course.total_seats) - Number(course.availed_seats)

      return [
        course.course_name,
        course.hours || 0,
        course.total_seats,
        availed_seats,
      ]
    })

    exportToExcel(
      exportTrainingListFileHeaders,
      formatData,
      'My Library Report'
    )
  }

  // const handleCountFilter = (status: string) => {
  //   setFilters((prevFilters: any) => {
  //     return { ...prevFilters, status_type: status, first: 0 }
  //   })
  // }

  // New function to handle opening the order modal
  const handleOpenOrderModal = (course: CourseType) => {
    const hasSeat = Number(course.total_seats) > Number(course.availed_seats)

    if (hasSeat) {
      // navigate directly
      navigate(`/admin/courses/adduser/${Number(course.course_id)}/`)
    } else {
      // fallback to modal
      navigate(`/admin/courses/adduser/${Number(course.course_id)}/`)
      // setSelectedCourse({
      //   courseId: course.course_id,
      //   courseName: course.course_name,
      //   price: course.price || 0,
      // })
      // setOrderModalOpen(true)
    }
  }

  return (
    <div className="w-full min-h-[85vh] max-h-[90vh] space-y-4 bg-white rounded-md px-4 py-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex  items-center gap-2 w-full justify-end">
          <div className="flex border rounded-md h-8 items-center font-normal">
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
                className={` py-1 px-3 border border-black text-white bg-red-400  disabled:pointer-events-auto disabled:cursor-not-allowed h-8 w-8`}
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </Button>
            )}
          </div>
          <Button
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600"
            onClick={handleDownload}
          >
            <i className="fa-solid fa-file-export md:mr-2"></i>
            <span className=" xs:hidden md:block">Export</span>
          </Button>
          <Button className="text-black text-nowrap xs:text-xs md:text-sm">
            <Link to="/admin/my-training" className="">
              <i className="fa-solid fa-laptop mr-1"></i> My Training
            </Link>
          </Button>
        </div>
      </div>

      {isFetching || isLoading ? (
        <div className="w-full text-center">
          <div className="">
            <AccordionSkeleton count={4} />
          </div>
        </div>
      ) : isError ? (
        <div className="w-full text-center py-12 text-red-500">
          <p className="text-lg">Error loading courses. Please try again.</p>
        </div>
      ) : courseData.length === 0 ? (
        <div className="w-full text-center py-12 text-gray-500">
          <p className="text-lg">No courses found.</p>
        </div>
      ) : (
        <ScrollArea className="h-[calc(93vh-180px)]">
          {/* <Accordion type="multiple" className="w-full"> */}
          <div className="grid grid-cols-1 gap-4">
            {courseData.map((course: CourseType) => {
              const usedPercentage =
                Number(course.total_seats) > 0
                  ? (Number(course.availed_seats) * 100) /
                    Number(course.total_seats)
                  : 0

              // Determine status color
              let statusColor = 'emerald'
              let statusText = 'Available'

              if (Number(course.availed_seats) >= Number(course.total_seats)) {
                statusColor = 'amber'
                statusText = 'In Use'
              }

              return (
                <Card
                  key={course.course_id}
                  className="border border-gray-200 rounded-md overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group relative cursor-pointer"
                  onClick={() => navigate(`/admin/courses/${course.course_id}`)}
                >
                  <div
                    className={`absolute left-0 top-0 h-full w-1 bg-${statusColor}-500`}
                  />
                  <CardContent className="px-4 sm:px-6 py-4 sm:py-5">
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto] w-full text-left">
                      {/* Course Info */}
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div
                          className={`p-2 sm:p-2.5 rounded-full bg-${statusColor}-50 text-${statusColor}-600 transition-all duration-200 group-hover:scale-110 flex shrink-0`}
                        >
                          <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3
                              className="font-medium text-sm sm:text-base line-clamp-2 max-w-[calc(100%-80px)] xs:max-w-[calc(100%-90px)] sm:max-w-[calc(100%-100px)] text-blue-500 cursor-pointer hover:underline"
                              onClick={() =>
                                navigate(`/admin/courses/${course.course_id}`)
                              }
                            >
                              {course.course_name}
                            </h3>
                            <Badge
                              className={`bg-${statusColor}-500 text-white hover:bg-${statusColor}-500 capitalize font-medium text-xs px-2 py-0.5 sm:px-2.5 sm:py-1 whitespace-nowrap shrink-0`}
                            >
                              {statusText}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Seats and Actions */}
                      <div className="flex  items-center gap-4 mt-3 sm:mt-0 sm:ml-4 sm:pl-4 sm:border-l sm:border-gray-100">
                        {/* Seats Info */}
                        <div className="flex-1 sm:flex-none sm:w-auto sm:min-w-[180px] lg:min-w-[200px]">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
                              <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />{' '}
                              Seats Usage
                            </span>
                            <span className="text-xs font-semibold">
                              {course.availed_seats} / {course.total_seats}
                            </span>
                          </div>
                          <Progress
                            value={usedPercentage}
                            className="h-1.5 sm:h-2 bg-gray-200"
                            indicatorColor={`bg-${statusColor}-500`}
                            // indicatorColor={`bg-yellow-400`}
                          />
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span>
                                  <Button
                                    variant="outline"
                                    className={` border-gray-400 hover:text-black gap-1 sm:gap-1.5 whitespace-nowrap  transition duration-200 ease-in-out `}
                                    onClick={(e) => {
                                      handleOpenOrderModal(course)
                                      e.stopPropagation()
                                    }}
                                    disabled={
                                      statusText === 'Expired' ? true : false
                                    }
                                  >
                                    {/* <Eye className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" /> */}
                                    <UserPlus className="h-4 w-4" />
                                    <span className="hidden sm:inline">
                                      Assign Seats
                                    </span>
                                  </Button>
                                </span>
                              </TooltipTrigger>
                              <TooltipContent className="">
                                <p>
                                  {statusText === 'Expired'
                                    ? 'Seats are inactive/expired in this course, so you cannot add/swap user'
                                    : 'Assign course'}
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  className={` border-gray-400 hover:text-black gap-1 sm:gap-1.5 whitespace-nowrap  transition duration-200 ease-in-out `}
                                  onClick={(e) => {
                                    handleRenewCertificate(course)
                                    e.stopPropagation()
                                  }}
                                >
                                  <Plus className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                                  <span className="hidden sm:inline text-xs sm:text-sm">
                                    Add More Seats
                                  </span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent className="text-black">
                                <p>Add more seats to this course</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      )}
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

      {/* Order Table Modal */}
      {selectedCourse && (
        <div
          className={`fixed inset-0 z-50 ${orderModalOpen ? 'block' : 'hidden'}`}
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setOrderModalOpen(false)}
          ></div>
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-xl font-semibold">
                  Orders for {selectedCourse.courseName}
                </h2>
                <button
                  onClick={() => setOrderModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-auto p-4">
                <OrderTableModal
                  orders={selectedCourse?.orders || []}
                  isFetching={isFetching}
                  isError={isError}
                  filters={filters}
                />
              </div>
              <div className="p-4 border-t flex justify-end">
                <Button onClick={() => setOrderModalOpen(false)}>Close</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
