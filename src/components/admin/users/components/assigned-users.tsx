import React, { useMemo } from 'react'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'

import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/table'
import {
  customTruncateHandler,
  dateToUSFormat,
  secondsToHMS,
} from '../../../utils/helper'
import { useGetUserCoursesAssignedQuery } from '../../../../app/services/api'
import { IGetUserCoursesAssigned } from '../../../../app/types'

import { Link, useNavigate } from 'react-router-dom'
import { Progress } from '../../../ui/progress'
import { Badge } from '../../../ui/Badge'
import { Button } from '../../../ui/button'
import { exportToExcel } from '../../../utils/xlsx'
import { Plus } from 'lucide-react'
const { VITE_AWS_CERTIFICATE_BASE_URL } = import.meta.env

type AssignedUsersType = {
  modalProps: { user_id: number; user_name: string; user_email: string }
  setUserCourseDataProps: (arg0: number) => void
}

export default function AssignedUsers({
  modalProps,
  setUserCourseDataProps,
}: AssignedUsersType) {
  // APi
  const { currentData, isLoading, isError } = useGetUserCoursesAssignedQuery(
    {
      user_id: modalProps.user_id,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )
  const navigate = useNavigate()

  const assignedUsersData = React.useMemo(() => {
    return Array.isArray(currentData?.response)
      ? (setUserCourseDataProps(currentData?.response?.length),
        currentData.response)
      : []
  }, [currentData?.response])
  const displayDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return isNaN(date.getTime())
      ? 'Invalid Date'
      : date.toLocaleDateString('en-US')
  }

  const handleDownload = () => {
    const formatData: (number | string)[][] = assignedUsersData.map(
      (item: IGetUserCoursesAssigned) => [
        item.course_name,
        displayDate(item?.enroll_time),
        `${item?.course_duration}hr`,
        `${(item?.time_spent / 60).toFixed(1)}hr`,
        dateToUSFormat(item?.completion_date),
        item.course_progress === 100
          ? 'Complete'
          : item.course_progress === 0
            ? 'Pending'
            : item.course_progress + '%',
        item.certificate_url
          ? `${VITE_AWS_CERTIFICATE_BASE_URL}${item.certificate_url}`
          : '-',
      ]
    )

    exportToExcel(
      [
        'Course Name',
        'Enrolled On',
        'Course Duration',
        'Time Spent',
        'Completion Date',
        'Progress',
        'Certificate URL',
      ],
      formatData,
      'User Progress'
    )
  }

  const columns: ColumnDef<IGetUserCoursesAssigned>[] = useMemo(
    () => [
      {
        accessorKey: 'course_name',
        header: 'Course Name',
        cell: ({ row }) => {
          return (
            <>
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
            </>
          )
        },
      },
      {
        accessorKey: 'enroll_time',
        header: 'Enrolled On',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4 relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className="w-full ps-3">
                      {displayDate(row.original.enroll_time)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">{row.original.enroll_time}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          )
        },
      },
      {
        accessorKey: 'course_duration',
        header: 'Course Duration',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4 relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden ">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full ps-10">
                      {customTruncateHandler(
                        `${row?.original?.course_duration}hr`
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {`${row?.original?.course_duration}`}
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
        accessorKey: 'time_spent',
        header: 'Time Spent',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full ps-5">
                      {secondsToHMS(row?.original?.time_spent)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {secondsToHMS(row?.original?.time_spent)}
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
        accessorKey: 'completion_date',
        header: 'Completion Date',
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full ps-14">
                      {customTruncateHandler(
                        dateToUSFormat(row?.original?.completion_date)
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {dateToUSFormat(row?.original?.completion_date)}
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
        accessorKey: 'course_progress',
        header: 'Progress',
        cell: ({ row }) => {
          const progress = row?.original?.course_progress ?? 0

          const getStatusBadge = (value: number) => {
            if (value === 100)
              return (
                <Badge className="bg-green-500 text-white flex justify-center hover:bg-green-500">
                  Completed
                </Badge>
              )
            if (value === 0)
              return (
                <Badge className="bg-red-500 hover:bg-red-500  text-white flex justify-center">
                  Pending
                </Badge>
              )
            return null
          }

          return (
            <div className="flex flex-col gap-2 w-full">
              {getStatusBadge(progress) || (
                <>
                  {' '}
                  <span className="text-center">{progress}%</span>
                  <Progress
                    indicatorColor="bg-primary"
                    value={progress}
                    className="h-2 bg-gray-200"
                  />
                </>
              )}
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
                    <TooltipTrigger className=" w-full">
                      {row?.original?.certificate_url ? (
                        <Link
                          className="text-blue-500 font-medium"
                          to={`${VITE_AWS_CERTIFICATE_BASE_URL}${row?.original.certificate_url}`}
                          target="blank"
                        >
                          <i className="fa-solid fa-certificate"></i>
                        </Link>
                      ) : (
                        '-'
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">View Certificate</p>
                    </TooltipContent>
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

  const table = useReactTable({
    data: assignedUsersData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })
  const totalProgress = assignedUsersData.reduce(
    (sum, course) => sum + course.course_progress,
    0
  )
  const averageProgress = totalProgress / assignedUsersData.length
  return (
    <div className="bg-white rounded-lg mb-4 mx-2">
      <div className="flex md:justify-between xs:flex-col md:flex-row items-center px-2">
        <div className="md:w-[60%] xs:w-full  flex gap-5 items-center my-2 p-1 ">
          <h2 className="font-semibold text-lg">Compliance</h2>
          <Progress
            indicatorColor="bg-primary"
            value={averageProgress}
            className="h-3 rounded-lg"
          />
        </div>
        <div className="flex gap-3">
          <Button
            // className="text-black text-nowrap mr-2 gap-2 items-center hover:text-black hover:bg-gray-200"
            // variant="outline"
            className="text-black"
            onClick={() => navigate(`/admin/courses`)}
          >
            <Plus className="h-4 w-4 mr-2" /> Assign Course
            {/* <i className="fa-solid fa-file-export mr-2"></i>Export */}
          </Button>
          {/* <Button
            // className="text-black text-nowrap mr-2 gap-2 items-center hover:text-black hover:bg-gray-200"
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600"
            onClick={handleDownload}
            disabled={assignedUsersData.length > 0 ? false : true}
          >
            <i className="fa-solid fa-file-export mr-2"></i>Export
          </Button> */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    variant="outline"
                    className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600"
                    onClick={handleDownload}
                    disabled={assignedUsersData.length === 0}
                  >
                    <i className="fa-solid fa-file-export mr-2"></i>Export
                  </Button>
                </span>
              </TooltipTrigger>
              {assignedUsersData.length === 0 && (
                <TooltipContent>
                  Assign at least one course to enable export
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
      <hr className="mb-2" />
      <div className="w-full space-y-2 bg-white ">
        <ScrollArea className="w-full max-h-[500px]">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {isLoading ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2 px-2">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              {/* ********* display none ******* */}
              <div className="flex flex-col w-full ">
                <h1 className="text-3xl text-center mb-4  hidden">
                  Assigned Courses
                </h1>
                <div className=" rounded-md p-2  mb-4 hidden">
                  <h1 className="font-bold ">
                    Name:{' '}
                    <span className="font-normal">{modalProps.user_name}</span>
                  </h1>
                  <h1 className="font-bold ">
                    Email Address:{' '}
                    <span className="font-normal">{modalProps.user_email}</span>
                  </h1>
                </div>
                {/* ********* XXXXXXXXXXXX ******* */}
                <div className="w-full flex justify-start "></div>
                <div className="w-full overflow-y-auto rounded-lg ">
                  <Table className="w-full rounded-lg">
                    <TableHeader className="border-b border-black bg-gray-200 rounded-t-lg">
                      {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                          {headerGroup.headers.map((header) => (
                            <TableHead
                              key={header.id}
                              onClick={() => header.column.toggleSorting()}
                              className="bg-gray-200 "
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
                      {!isError ? (
                        table.getRowModel().rows.length ? (
                          table.getRowModel().rows.map((row) => (
                            <TableRow
                              key={row.id}
                              data-state={row.getIsSelected() && 'selected'}
                            >
                              {row.getVisibleCells().map((cell) => (
                                <TableCell className="" key={cell.id}>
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
                        )
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={columns.length}
                            className="h-24 text-center"
                          >
                            No Course Assigned
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}
