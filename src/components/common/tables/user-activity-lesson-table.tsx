import React, { useEffect, useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'

import { Button } from '../../ui/button'
import { customTruncateHandler } from '../../utils/helper'
import { Input } from '../../ui/input'
import { useLocation } from 'react-router-dom'
import { useUserActivityLessonsReportQuery } from '../../../app/services/user-activity'
import { toast } from '../../ui/use-toast'
import { exportToExcel } from '../../utils/xlsx'
import { DynamicDataTable } from '../../ui/table/table'
import { Pagination } from '../../ui/table/pagination'

type Resources = {
  user_course_id: number
  user_id: number
  course_id: number
  lesson_id: number
  topic_id: number
  lesson_name: string
  topic_title: string
  current_time: number
  total_duration: number

  created_on: Date
  updated_on: Date
  customer_user_agent: string
  timer: number
  topic_started_date: Date
  topic_completion_date: Date

  status: string
  sort_index: boolean
}

const initialFilters: any = {
  first: 0,
  rows: 10,
  search: '',
}
type reportTopicActivity = {
  type?: string
  disable?: boolean
}

const exportFileHeaders = ['Lesson ID', 'Lesson Name', 'Status']

export default function UserActivityLessonTable(props: reportTopicActivity) {
  // const { reportActivityContext } = useReportActivityStateContext()

  // const { user_id, cid, ucid } = useParams()
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)

  const user_id = searchParams.get('user_id')
  const cid = searchParams.get('cid')
  const ucid = searchParams.get('ucid')

  console.log({ user_id, cid, ucid, searchParams })

  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState<any>(initialFilters)
  // APi
  const { currentData, refetch, isError, isFetching }: any =
    useUserActivityLessonsReportQuery(
      new URLSearchParams({
        user_id: user_id,
        cid: cid,
        ucid: ucid,
        ...filters,
      }).toString(),
      {
        refetchOnMountOrArgChange: true,
      }
    )
  const topicsData = React.useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? currentData?.response?.data
      : []
  }, [currentData?.response])

  const topicsCount = React.useMemo(() => {
    return currentData?.response?.count ? +currentData?.response?.count : 0
  }, [currentData?.response])

  console.log({ currentData: currentData?.response?.data })
  console.log({ topicsData, topicsCount })
  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'lesson_id',
      header: 'Lesson ID',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {row?.original?.lesson_id}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">{row?.original?.lesson_id}</p>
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
      accessorKey: 'lesson_name',
      header: '	Lesson Name',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {customTruncateHandler(row?.original?.lesson_name, 40)}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">
                        {row?.original?.lesson_name}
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
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4   relative w-fit">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              {row?.original?.status}
            </div>
          </div>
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
    if (!searchQuery || searchQuery?.trim() === '') {
      return toast({
        variant: 'destructive',
        title: 'Search field is empty. Enter a keyword to see results.',
      })
    }
    setFilters((prevFilters: any) => {
      const { search, ...rest } = prevFilters
      console.log('searching', search)

      if (type == 'clear') setSearchQuery('')
      return type == 'clear'
        ? { ...rest, first: 0 }
        : { ...prevFilters, search: searchQuery, first: 0 }
    })
  }

  const handleDownload = () => {
    const formatData: (number | string)[][] = topicsData.map(
      (item: Resources) => [item.lesson_id, item.lesson_name, item.status]
    )

    exportToExcel(exportFileHeaders, formatData, 'Lesson Report')
  }
  return (
    <div className="w-full min-h-[75vh] max-h-[80vh] space-y-2 bg-white rounded-md px-4">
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
            disabled={filters?.search ? true : false}
          />
          {filters?.search ? (
            <Button
              onClick={() => handleSearch('clear')}
              className={` py-1 px-3 border border-black text-white bg-red-400  disabled:pointer-events-auto disabled:cursor-not-allowed h-8 w-8`}
            >
              <i className="fa-solid fa-xmark text-xl"></i>
            </Button>
          ) : (
            <Button
              onClick={() => handleSearch('submit')}
              // disabled={filters?.search ? true : false}
              className={`py-1 px-2 text-black  disabled:pointer-events-auto disabled:cursor-not-allowed border-none outline-none w-8 h-8`}
            >
              <i className="fa-solid fa-magnifying-glass "></i>{' '}
            </Button>
          )}
        </div>
      </div>

      <DynamicDataTable
        data={topicsData}
        columns={columns}
        loading={isFetching}
        error={isError}
        filters={filters}
        isCard={false}
      />
      <Pagination
        currentPage={filters.first}
        totalCount={topicsCount || 0}
        rowsPerPage={filters.rows}
        onPageChange={handlePagination}
        onRowsChange={(newRows) => {
          // const newTotalPages = Math.max(
          //   1,
          //   Math.ceil((topicsCount ?? 0) / newRows)
          // )
          // const newPage = Math.min(filters.page, newTotalPages - 1)
          // const newStart = Math.max(0, newPage * newRows)

          setFilters((prev: typeof initialFilters) => ({
            ...prev,
            rows: newRows,
            // page: newPage,
            // start: newStart,
          }))
        }}
      />
    </div>
  )
}
