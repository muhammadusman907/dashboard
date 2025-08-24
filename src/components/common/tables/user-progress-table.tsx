import React, { useEffect, useMemo, useState } from 'react'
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
  dateToUSFormat,
  displayDateNew,
  isValidDate,
} from '../../utils/helper'
import { useUserProgressQuery } from '../../../app/services/reports'
import { useAppSelector } from '../../../app/hooks'
import { Input } from '../../ui/input'
import { RootState } from '../../../app/store'
import { IUserProgressData } from '../../../app/types'
import { Link, useNavigate } from 'react-router-dom'
import PieChart from '../charts/pie-chart'
import ReportBoxCard from '../../admin/reports/components/course-box-card'
import { exportToExcel } from '../../utils/xlsx'
// import { z } from 'zod'
import DynamicFiltersStateManagement from '../../utils/dynamic-filters-state-management'
import { useReportActivityStateContext } from '../../admin/reports/activity-state-context'
// import FilterDrawerMUI from '../drawers/filter-drawer-mui'
import { DynamicDataTable } from '../../ui/table/table'
import { Pagination } from '../../ui/table/pagination'
import { Badge } from '../../ui/Badge'
// const { VITE_AWS_CERTIFICATE_BASE_URL } = import.meta.env
import { Card, CardContent, CardFooter, CardHeader } from '../../ui/card'
import { Progress } from '../../ui/progress'
import { Calendar, Clock, Eye, FileText, User } from 'lucide-react'
import CardSkeleton from './../../ui/loader/card-loader'
const exportFileHeaders = [
  'Full Name',
  'Email',
  'Order#',
  'Course Name',
  'Start Date',
  'End Date',
  'Status',
  'In-Progress',
  'Certificate',
]

const initialFilters = {
  page: 0,
  start: 0,
  rows: 10,
  search: '',
}
type userDataTableType = {
  type?: string
  disable?: boolean
}

// FILTER DATA //

// const optionSchema = z.object({
//   label: z.string().optional(),
//   value: z.string().optional(),
//   disable: z.boolean().optional(),
// })

// const emailSchema = z.object({
//   label: z.string().optional(),
//   value: z.string().optional(),
// })

// const FormSchema = z.object({
//   course_name: z.array(optionSchema).optional(),
//   email: z.array(emailSchema).optional(),
//   start_date: z.coerce.string().optional().nullable(),
//   end_date: z.coerce.string().optional().nullable(),
//   status: z.array(emailSchema).optional(),
//   progress: z.number().optional(),
// })

export default function UserProgressTable(props: userDataTableType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { setReportActivityContext } = useReportActivityStateContext()

  // use toast
  const [searchQuery, setSearchQuery] = useState<any>(null)
  const navigate = useNavigate()
  const [filters, setFilters] = useState(initialFilters)
  const [dynamicFilters, setDynamicFilters] = useState({
    course_name: [],
    email: [],
    start_date: '',
    end_date: '',
    status: [],
  })

  // APi
  const { currentData, refetch, isError, isFetching } = useUserProgressQuery(
    {
      ...filters,
      user_id: loginValue?.id,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  console.log({ currentData })

  const userProgressData = React.useMemo(() => {
    return Array.isArray(currentData?.response.data)
      ? currentData.response.data
      : []
  }, [currentData?.response?.data])

  const dataCount = React.useMemo(
    () => currentData?.response.totalPaginationCount,
    [currentData?.response.totalPaginationCount]
  )

  // const courseStatuses = [
  //   { label: 'Complete', value: 'complete' },
  //   { label: 'Progress', value: 'progress' },
  //   { label: 'Not Started', value: 'not started' },
  //   { label: 'Exam Pending', value: 'exam pending' },
  // ]

  // const DataProps = [
  //   {
  //     schema: FormSchema,
  //     data: [
  //       {
  //         label: 'Course Name',
  //         name: 'course_name',
  //         type: 'multiselect',
  //         dataType: 'string',
  //         options: currentData?.response?.filterCourseNames.filter(
  //           (item) => item.label != null
  //         ),
  //       },
  //       {
  //         label: 'Emails',
  //         name: 'email',
  //         type: 'multiselect',
  //         dataType: 'string',
  //         options: currentData?.response?.filterEmails.filter(
  //           (item) => item.label != null
  //         ),
  //       },
  //       {
  //         label: 'Status',
  //         name: 'status',
  //         type: 'multiselect',
  //         dataType: 'string',
  //         options: courseStatuses.filter((item) => item.label != null),
  //       },
  //       {
  //         label: 'Start Date',
  //         name: 'start_date',
  //         type: 'date',
  //         dataType: 'string',
  //       },
  //       {
  //         label: 'End Date',
  //         name: 'end_date',
  //         type: 'date',
  //         dataType: 'string',
  //       },
  //     ],
  //   },
  // ]

  useEffect(() => {
    console.log({ dynamicFilters, filters }, 'dynamicFiltersdynamicFilters')

    const reqParams = {
      course_name: dynamicFilters.course_name.length
        ? dynamicFilters.course_name
        : null,
      email: dynamicFilters.email.length ? dynamicFilters.email : null,
      start_date:
        dynamicFilters.start_date && isValidDate(dynamicFilters.start_date)
          ? new Date(dynamicFilters.start_date).toISOString()
          : '',
      end_date:
        dynamicFilters.end_date && isValidDate(dynamicFilters.end_date)
          ? new Date(dynamicFilters.end_date).toISOString()
          : '',
      status: dynamicFilters.status.length ? dynamicFilters.status : null,
    }

    if (
      reqParams.course_name !== null ||
      reqParams.email !== null ||
      reqParams.end_date !== '' ||
      reqParams.start_date !== '' ||
      reqParams.status !== null
    ) {
      const c_name = reqParams?.course_name?.map((d: any) => d.label)
      const email_name = reqParams?.email?.map((d: any) => d.label)
      const status_name = reqParams?.status?.map((d: any) => d.value)

      const { course_name, email, ...rest } = reqParams
      console.log({ course_name, email, email_name })
      console.log({ c_name })
      setFilters((prev) => ({
        ...prev,
        ...rest,
        email: JSON.stringify(email_name),
        course_name: JSON.stringify(c_name),
        status: JSON.stringify(status_name),
      }))
    }
  }, [dynamicFilters])

  const columns: ColumnDef<IUserProgressData>[] = useMemo(
    () => [
      {
        accessorKey: 'order_id',
        header: 'Order Id',
        cell: ({ row }) => {
          return (
            <div
              className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden"
              onClick={() =>
                navigate(`/admin/orders/view/${row?.original?.order_id}`)
              }
            >
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="capitalize">
                    {customTruncateHandler(String(row?.original?.order_id))}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-base font-normal capitalize">
                      {row?.original?.order_id}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )
        },
      },
      {
        accessorKey: 'full_name',
        header: 'Full Name',
        cell: ({ row }) => {
          return (
            <>
              <div className="flex items-center gap-4 relative w-fit">
                <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden text-blue-600">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger className=" w-full">
                        <Link
                          to={`/admin/reports/user-activity?user_id=${row?.original?.user_id}&cid=${row?.original?.course_id}&ucid=${row?.original?.user_course_id}`}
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
                        >
                          {customTruncateHandler(row?.original?.full_name, 40)}
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="font-normal">
                          {row?.original?.full_name}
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
      // {
      //   accessorKey: 'email',
      //   header: 'Email',
      //   cell: ({ row }) => {
      //     return (
      //       <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
      //         <TooltipProvider>
      //           <Tooltip>
      //             <TooltipTrigger className="capitalize">
      //               {String(row?.original?.email)}
      //             </TooltipTrigger>
      //             <TooltipContent>
      //               <p className="text-base font-normal capitalize text-black">
      //                 {row?.original?.email}
      //               </p>
      //             </TooltipContent>
      //           </Tooltip>
      //         </TooltipProvider>
      //       </div>
      //     )
      //   },
      // },

      {
        accessorKey: 'course_name',
        header: 'Course',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {customTruncateHandler(row?.original?.course_name, 40)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.course_name}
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
        accessorKey: 'start_time',
        header: 'Start Date',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {customTruncateHandler(
                        displayDateNew(row?.original?.start_time),
                        40
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">{row?.original?.start_time}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'completion_date',
        header: 'End Date',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {customTruncateHandler(
                        displayDateNew(row?.original?.completion_date),
                        40
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.completion_date}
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
        accessorKey: 'status',
        header: 'Status',
        enableSorting: false,
        cell: ({ row }) => {
          const status = row?.original?.status?.toLowerCase() as
            | 'complete'
            | 'progress'
            | 'not started'
            | 'exam pending'

          const isActive = row?.original?.is_active

          // Define background colors
          const statusColors: Record<string, string> = {
            complete: 'bg-emerald-500',
            progress: 'bg-amber-400',
            'not started': 'bg-blue-500',
            'exam pending': 'bg-rose-500',
            expired: 'bg-red-500',
          }

          const displayStatus = isActive === '0' ? 'expired' : status

          return (
            <div className="flex items-center gap-4 relative w-fit">
              <Badge
                className={`capitalize text-white px-2 py-1 ${statusColors[displayStatus] || 'bg-gray-400'}`}
              >
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className="w-full capitalize">
                      {customTruncateHandler(
                        displayStatus === 'progress'
                          ? 'in-progress'
                          : displayStatus,
                        40
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal capitalize">
                        {displayStatus === 'progress'
                          ? 'in-progress'
                          : displayStatus}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Badge>
            </div>
          )
        },
      },

      // {
      //   accessorKey: 'completion',
      //   header: 'Progress',
      //   cell: ({ row }) => {
      //     return (
      //       <div className="flex items-center text-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
      //         {row?.original?.completion}%
      //       </div>
      //     )
      //   },
      // },
      // {
      //   accessorKey: 'certificate_url',
      //   header: 'Certificate',
      //   cell: ({ row }) => {
      //     return (
      //       <div className="flex items-center gap-4 relative ">
      //         <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
      //           <TooltipProvider>
      //             <Tooltip>
      //               <TooltipTrigger className=" w-full">
      //                 {row?.original?.certificate_url ? (
      //                   <Link
      //                     className="text-blue-500 font-medium"
      //                     to={`${VITE_AWS_CERTIFICATE_BASE_URL}${row?.original.certificate_url}`}
      //                     target="_blank"
      //                   >
      //                     View Certificate
      //                   </Link>
      //                 ) : (
      //                   '-'
      //                 )}
      //               </TooltipTrigger>
      //               <TooltipContent>
      //                 <p className="text-black font-normal">
      //                   {row?.original?.certificate_url}
      //                 </p>
      //               </TooltipContent>
      //             </Tooltip>
      //           </TooltipProvider>
      //         </div>
      //       </div>
      //     )
      //   },
      // },
      // {
      //   accessorKey: 'activity',
      //   header: 'View Activity',
      //   cell: ({ row }) => {
      //     return (
      //       <div className="flex items-center gap-4 relative">
      //         <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
      //           <TooltipProvider>
      //             <Tooltip>
      //               <TooltipTrigger className=" w-full">
      //                 <Link
      //                   to={`/admin/reports/user-activity?user_id=${row?.original?.user_id}&cid=${row?.original?.course_id}&ucid=${row?.original?.user_course_id}`}
      //                   onClick={() =>
      //                     setReportActivityContext({
      //                       course: {
      //                         userName: row.original.full_name,
      //                         courseName: row.original.course_name,
      //                         certificate: row.original.certificate_url,
      //                         status: row.original.status,
      //                         startDate: row.original.start_time,
      //                         endDate: row.original.completion_date,
      //                         completionPercentage: row.original.completion,
      //                       },
      //                     })
      //                   }
      //                 >
      //                   <i className="fa-regular fa-eye" />
      //                 </Link>
      //               </TooltipTrigger>
      //               <TooltipContent>
      //                 <p className="text-black font-normal">/user-activity</p>
      //               </TooltipContent>
      //             </Tooltip>
      //           </TooltipProvider>
      //         </div>
      //       </div>
      //     )
      //   },
      // },
    ],
    []
  )
  function handlePagination(page: number, start: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, page, start }))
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

  const handleDownload = () => {
    const formatData: (number | string)[][] = userProgressData.map(
      (item: IUserProgressData) => [
        item.full_name,
        item.email,
        item.order_id.toString(),
        item.course_name,
        dateToUSFormat(item?.start_time),
        dateToUSFormat(item?.completion_date),
        item.status,
        item.completion + '%',
        item.certificate_url ? item.certificate_url : '-',
      ]
    )

    exportToExcel(exportFileHeaders, formatData, 'User Progress')
  }

  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      <div className=" flex-row justify-evenly hidden">
        <PieChart
          completed={currentData?.response?.completed || 0}
          inProgress={currentData?.response?.inProgress || 0}
          notStarted={currentData?.response?.notStarted || 0}
        />
        <ReportBoxCard
          data={{
            label: 'TOTAL USERS',
            value: currentData?.response.totalUser || 0,
          }}
        />
        <ReportBoxCard
          data={{
            label: 'COMPLETED',
            value: currentData?.response.completed || 0,
          }}
        />
        <ReportBoxCard
          data={{
            label: 'IN PROGRESS',
            value: currentData?.response.inProgress || 0,
          }}
        />
        <ReportBoxCard
          data={{
            label: 'NOT STARTED',
            value: currentData?.response.notStarted || 0,
          }}
        />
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
            // disabled={filters?.search ? true : false}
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
        {/* <FilterDrawerMUI
          FormSchema={FormSchema}
          DataFromProps={DataProps}
          setDynamicFilters={setDynamicFilters}
          dynamicFilters={dynamicFilters}
          // refetch={refetch}
          setFilters={setFilters}
          initialFilters={initialFilters}
        /> */}
      </div>

      <DynamicFiltersStateManagement
        dynamicFilters={dynamicFilters}
        setDynamicFilters={setDynamicFilters as any}
        setFilters={setFilters}
      />
      <DynamicDataTable
        data={userProgressData}
        columns={columns}
        loading={isFetching}
        error={isError}
        filters={filters}
        isCard={true}
        onFiltersChange={setFilters}
      />

      {isFetching ? (
        <div className="sm:block md:hidden">
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userProgressData.map((item) => (
            <UserProgressCard
              key={`${item.user_id}-${item.course_id}`}
              data={{
                ...item,
                user_id: String(item.user_id),
                course_id: String(item.course_id),
                user_course_id: String(item.user_course_id),
                status: item.status as
                  | 'progress'
                  | 'complete'
                  | 'not started'
                  | 'exam pending',
              }}
              onViewActivity={setReportActivityContext}
              navigate={navigate}
            />
          ))}
        </div>
      )}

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
  )
}

;('use client')

interface UserProgressCardProps {
  data: {
    order_id: string
    user_id: string
    course_id: string
    user_course_id: string
    full_name: string
    email: string
    course_name: string
    start_time: string
    completion_date: string
    status: 'complete' | 'progress' | 'not started' | 'exam pending'
    completion: number
    certificate_url: string | null
  }
  onViewActivity: (data: any) => void
  navigate: (path: string) => void
}

export function UserProgressCard({
  data,
  onViewActivity,
  navigate,
}: UserProgressCardProps) {
  // const [isHovered, setIsHovered] = useState(false)

  // Define status colors
  const statusColors = {
    complete: 'bg-emerald-500',
    progress: 'bg-amber-400',
    'not started': 'bg-blue-500',
    'exam pending': 'bg-rose-500',
  }

  // Define progress color based on completion percentage
  const getProgressColor = (status: string) => {
    if (status === 'complete') return 'bg-emerald-500'
    if (status === 'progress') return 'bg-amber-400'
    if (status === 'exam pending') return 'bg-rose-500'
    return 'bg-blue-500' // default: "not started" or unknown status
  }

  return (
    <Card
      className="overflow-hidden border-0 shadow-md bg-white/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg md:hidden xs:block"
      // onMouseEnter={() => setIsHovered(true)}
      // onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 ${
          statusColors[data.status.toLowerCase() as keyof typeof statusColors]
        }`}
      />
      <CardHeader className="p-4 pb-0 flex flex-row justify-between items-start">
        <div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to={`/admin/reports/user-activity?user_id=${data.user_id}&cid=${data.course_id}&ucid=${data.user_course_id}`}
                  className="text-lg font-semibold hover:text-primary transition-colors line-clamp-1"
                  onClick={() =>
                    onViewActivity({
                      course: {
                        userName: data.full_name,
                        courseName: data.course_name,
                        certificate: data.certificate_url,
                        status: data.status,
                        startDate: data.start_time,
                        endDate: data.completion_date,
                        completionPercentage: data.completion,
                      },
                    })
                  }
                >
                  {customTruncateHandler(data.full_name, 30)}
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p className="font-normal">{data.full_name}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div
            className="text-sm text-muted-foreground mt-1 cursor-pointer hover:text-primary transition-colors"
            onClick={() => navigate(`/admin/orders/view/${data.order_id}`)}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  Order: {customTruncateHandler(data.order_id, 15)}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-normal">{data.order_id}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <Badge
          className={`${statusColors[data.status.toLowerCase() as keyof typeof statusColors]} text-white capitalize`}
        >
          {data.status}
        </Badge>
      </CardHeader>

      <CardContent className="p-4 pt-3">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-primary" />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="line-clamp-1 font-medium">
                    {data.course_name}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{data.course_name}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-between gap-2 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Started:</span>
                <span>{displayDateNew(data.start_time)}</span>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Completed:</span>
                <span>
                  {data.completion_date
                    ? displayDateNew(data.completion_date)
                    : 'In Progress'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{data.completion}%</span>
            </div>
            <Progress
              indicatorColor={getProgressColor(data.status)}
              value={data.completion}
              className={`h-2`}
            />
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-1 px-2 flex justify-between items-center bg-gray-100">
        <div className="flex items-center gap-2 text-sm">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">User ID:</span>
          <span className="font-medium">
            {customTruncateHandler(data.user_id, 10)}
          </span>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="p-2 h-8 w-8 rounded-full bg-slate-200 text-black hover:text-black hover:bg-slate-200 transition-all"
                asChild
              >
                <Link
                  to={`/admin/reports/user-activity?user_id=${data.user_id}&cid=${data.course_id}&ucid=${data.user_course_id}`}
                  onClick={() =>
                    onViewActivity({
                      course: {
                        userName: data.full_name,
                        courseName: data.course_name,
                        certificate: data.certificate_url,
                        status: data.status,
                        startDate: data.start_time,
                        endDate: data.completion_date,
                        completionPercentage: data.completion,
                      },
                    })
                  }
                >
                  <Eye className="h-4 w-4 transition-transform duration-300 hover:translate-x-1" />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">View Activity</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </CardFooter>
    </Card>
  )
}
