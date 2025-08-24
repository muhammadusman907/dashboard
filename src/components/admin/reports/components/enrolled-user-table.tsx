import React, { useMemo, useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'

import { customTruncateHandler, displayDateNew } from '../../../utils/helper'
import { useGetAllUserReportsQuery } from '../../../../app/services/reports'
import { IGetAllUserReportsData } from '../../../../app/types'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { DynamicDataTable } from '../../../ui/table/table'
import { Pagination } from '../../../ui/table/pagination'
import { useReportActivityStateContext } from '../activity-state-context'
const { VITE_AWS_CERTIFICATE_BASE_URL } = import.meta.env

type enrolledUsersType = {
  course_id: string
  user_id: string
}

const initialFilters = {
  page: 0,
  start: 0,
  rows: 10,
  search: '',
}

export default function EnrolledUsers() {
  const { course_id, user_id } = useParams<enrolledUsersType>()

  const [filters, setFilters] = useState(initialFilters)
  const navigate = useNavigate()
  const { setReportActivityContext } = useReportActivityStateContext()
  // APi
  const { currentData, isFetching, isError } = useGetAllUserReportsQuery(
    {
      course_id: Number(course_id),
      user_id: Number(user_id),
      ...filters,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const userProgressData = React.useMemo(() => {
    return Array.isArray(currentData?.response?.userOrders)
      ? currentData.response.userOrders
      : []
  }, [currentData?.response])

  const dataCount = React.useMemo(() => {
    return currentData?.response?.totalCount !== undefined
      ? +currentData.response.totalCount
      : 0
  }, [currentData?.response])
  console.log({ dataCount })
  const columns: ColumnDef<IGetAllUserReportsData>[] = useMemo(
    () => [
      {
        accessorKey: 'full_name',
        header: 'Full Name',
        cell: ({ row }) => {
          return (
            <>
              <div className="flex items-center gap-4   relative w-fit">
                <div
                  className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden text-blue-600"
                  onClick={() => {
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
                    navigate(
                      `/admin/reports/user-activity?user_id=${row?.original?.user_id}&cid=${row?.original?.course_id}&ucid=${row?.original?.user_course_id}`
                    )
                  }}
                >
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger className=" w-full">
                        {customTruncateHandler(row?.original?.full_name, 40)}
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
      //             <TooltipTrigger className="">
      //               {String(row?.original?.email)}
      //             </TooltipTrigger>
      //             <TooltipContent>
      //               <p className="text-base font-normal text-black">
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
        accessorKey: 'enroll_time',
        header: 'Enrolled Date',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {
                        // customTruncateHandler(
                        displayDateNew(row?.original?.enroll_date)
                        // )
                      }
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.enroll_date}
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
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full capitalize">
                      {customTruncateHandler(row?.original?.status, 40)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">{row?.original?.status}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'certificate_url',
        header: 'Certificate',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4 relative ">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className="w-full text-start ">
                      {row?.original?.certificate_url ? (
                        <Link
                          className="text-blue-500 font-medium"
                          to={`${VITE_AWS_CERTIFICATE_BASE_URL}${row?.original.certificate_url}`}
                          target="blank"
                        >
                          View Certificate
                        </Link>
                      ) : (
                        '-'
                      )}
                    </TooltipTrigger>
                    {/* <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.certificate_url}
                      </p>
                    </TooltipContent> */}
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          )
        },
      },
    ],
    []
  )
  function handlePagination(page: number, start: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, page, start }))
  }

  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      <div className="rounded text-wrap">
        <h1 className="text-xl py-2 text-wrap">
          Course Name: {userProgressData[0]?.course_name}
        </h1>
        {/* <h1 className="text-xl">Enrolled Users</h1> */}
      </div>
      <DynamicDataTable
        data={userProgressData}
        columns={columns}
        loading={isFetching}
        error={isError}
        filters={filters}
        isCard={false}
        onFiltersChange={setFilters}
      />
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
