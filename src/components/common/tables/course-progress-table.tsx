import React, { useEffect, useState } from 'react'
import {
  ColumnDef,
  // ColumnFiltersState,
} from '@tanstack/react-table'

// import CustomSelect, { TOption } from '../custom-select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'

import { Button } from '../../ui/button'
import { customTruncateHandler } from '../../utils/helper'
import { useCourseProgressQuery } from '../../../app/services/reports'
import { useAppSelector } from '../../../app/hooks'
import { Input } from '../../ui/input'
import { RootState } from '../../../app/store'
import { ICourseProgressData } from '../../../app/types'
import ReportBoxCard from '../../admin/reports/components/course-box-card'
import { useNavigate } from 'react-router-dom'
import { DynamicDataTable } from '../../ui/table/table'
import { Pagination } from '../../ui/table/pagination'

type courseDataTableType = {
  type?: string
  disable?: boolean
}

const initialFilters = {
  page: 0,
  start: 0,
  rows: 10,
  search: '',
}

export default function CourseProgressTable(props: courseDataTableType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState(initialFilters)

  const { currentData, refetch, isError, isFetching } = useCourseProgressQuery(
    {
      ...filters,
      user_id: loginValue?.id,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const courseProgressData = React.useMemo(() => {
    return Array.isArray(currentData?.response.data)
      ? currentData.response.data
      : []
  }, [currentData?.response])

  const dataCount = React.useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? +currentData?.response?.totalPaginationCount
      : 1
  }, [currentData?.response])

  const navigator = useNavigate()

  const columns: ColumnDef<ICourseProgressData>[] = [
    {
      accessorKey: 'course_name',
      header: 'Course Name',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4 relative w-full">
              <div className="w-full relative break-words whitespace-normal">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className="text-blue-500 font-semibold w-full break-words whitespace-normal cursor-pointer"
                        onClick={() =>
                          navigator(
                            `/admin/reports/enrolled-users/${row?.original.course_id}/${loginValue?.id}`
                          )
                        }
                      >
                        {row?.original?.course_name}
                      </div>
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
          </>
        )
      },
    },
    {
      accessorKey: 'total_seats',
      header: 'Total Seats',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(String(row?.original?.total_seats))}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.total_seats}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      accessorKey: 'seats_availed',
      header: 'Seats Availed',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(String(row?.original?.seats_availed))}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.seats_availed}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
    {
      accessorKey: 'seats_availed',
      header: 'Not Assigned',
      enableSorting: false,
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden ">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className=" capitalize">
                  {customTruncateHandler(
                    String(
                      row?.original?.total_seats - row?.original?.seats_availed
                    )
                  )}
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-base font-normal capitalize">
                    {row?.original?.total_seats - row?.original?.seats_availed}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )
      },
    },
  ]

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

  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      <div className=" flex-row justify-evenly hidden">
        <ReportBoxCard
          data={{
            label: 'TOTAL COURSES',
            value: currentData?.response.totalCourse || 0,
          }}
        />
        <ReportBoxCard
          data={{
            label: 'ENROLLMENTS',
            value: currentData?.response.enrollments || 0,
          }}
        />
        <ReportBoxCard
          data={{
            label: 'ASSIGNED',
            value: currentData?.response.assigned || 0,
          }}
        />
        <ReportBoxCard
          data={{
            label: 'NOT ASSIGNED',
            value: currentData?.response.notAssigned || 0,
          }}
        />
      </div>
      <div className="flex items-center justify-between my-2">
        <div className=" text-4xl font-semibold capitalize">
          {/* {props?.type ?? "Customers"} */}
        </div>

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
      </div>
      <DynamicDataTable
        data={courseProgressData}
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
        <>
          {courseProgressData.map((course) => (
            <CourseProgressCard
              key={course.course_id}
              data={{
                course_id: course.course_id,
                course_name: course.course_name,
                total_seats: course.total_seats,
                seats_availed: course.seats_availed,
              }}
              loginValue={loginValue}
              customTruncateHandler={customTruncateHandler}
            />
          ))}
        </>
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

// import { useNavigate } from "react-router-dom"
import { BookOpen, Users, UserMinus, UserCheck } from 'lucide-react'

import { Card, CardContent } from '../../ui/card'
import { Progress } from '../../ui/progress'
import CardSkeleton from '../../ui/loader/card-loader'
// import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../../../ui/tooltip"

interface ICourseProgress {
  course_id: number
  course_name: string
  total_seats: number
  seats_availed: number
}

interface CourseProgressCardProps {
  data: ICourseProgress
  loginValue: { id: number }
  customTruncateHandler: (text: string, length?: number) => string
}

function CourseProgressCard({
  data,
  loginValue,
  customTruncateHandler,
}: CourseProgressCardProps) {
  const navigate = useNavigate()

  // Calculate usage percentage and determine status color
  const usagePercentage =
    data.total_seats > 0 ? (data.seats_availed / data.total_seats) * 100 : 0
  const notAssigned = data.total_seats - data.seats_availed

  // Determine status color based on usage
  let statusColor = 'emerald'

  if (usagePercentage >= 90) {
    statusColor = 'amber' // Almost full
  }

  if (usagePercentage === 100) {
    statusColor = 'rose' // Completely full
  }

  return (
    <Card className="overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 bg-white group relative sm:block md:hidden">
      <div
        className={`absolute left-0 top-0 h-full w-1 bg-${statusColor}-500`}
      />

      <CardContent className="px-5 py-4 space-y-3">
        {/* Course Name with Icon */}
        <div className="flex items-start gap-3">
          <div
            className={`p-2.5 rounded-full bg-${statusColor}-50 text-${statusColor}-600 transition-all duration-200 group-hover:scale-110`}
          >
            <BookOpen className="h-5 w-5" />
          </div>

          <div className="flex-1 min-w-0">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger
                  className="text-left block w-full"
                  onClick={() =>
                    navigate(
                      `/admin/reports/enrolled-users/${data.course_id}/${loginValue?.id}`
                    )
                  }
                >
                  <h3 className="font-medium transition-colors text-sm sm:text-base truncate flex items-center h-10">
                    {customTruncateHandler(data.course_name, 40)}
                  </h3>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-black font-normal">{data.course_name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Seats Information */}
        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1.5 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Total Seats
            </span>
            <span className="text-sm font-medium text-gray-800">
              {data.total_seats}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1.5 flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" /> Seats Availed
            </span>
            <span className="text-sm font-medium text-gray-800">
              {data.seats_availed}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs text-gray-500 mb-1.5 flex items-center gap-1.5">
              <UserMinus className="h-3.5 w-3.5" /> Not Assigned
            </span>
            <span className="text-sm font-medium text-gray-800">
              {notAssigned}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-50 py-1 px-3 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Seats Usage
            </span>
            <span className="text-xs font-semibold">
              {data.seats_availed} / {data.total_seats}
            </span>
          </div>
          <Progress
            value={usagePercentage}
            className="h-2 bg-gray-200"
            indicatorColor={`bg-${statusColor}-500`}
          />
          <div className="flex justify-end mt-1">
            <span className={`text-xs font-medium text-${statusColor}-600`}>
              {usagePercentage.toFixed(0)}% used
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
