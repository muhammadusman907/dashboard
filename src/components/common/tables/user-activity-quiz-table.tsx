import React, { useEffect, useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'

import { Button } from '../../ui/button'
import { customTruncateHandler, formatDateTime } from '../../utils/helper'
import { Input } from '../../ui/input'
import { useSearchParams } from 'react-router-dom'
import { useUserActivityQuizReportQuery } from '../../../app/services/user-activity'
import QuizDetailTable from './quiz-detail-table'
import { toast } from '../../ui/use-toast'
import { exportToExcel } from '../../utils/xlsx'
import { DynamicDataTable } from '../../ui/table/table'
import { Pagination } from '../../ui/table/pagination'
import { Dialog, DialogContent, DialogHeader } from '../../ui/dialog'

type Resources = {
  id: number
  quiz_id: number
  user_id: number
  course_id: number
  user_course_id: number
  score: number
  start_time: Date
  end_time: Date
  name: string
}

const exportFileHeaders = [
  'Quiz Id',
  'Quiz Name',
  'Score',
  'Date Started',
  'Date Completed',
]

type ModalParams = {
  user_id: number
  cid: number
  ucid: number
  quiz_id: number
}

const initialFilters: any = {
  first: 0,
  rows: 10,
  // skip: 10,
}
type reportQuizActivity = {
  type?: string
  disable?: boolean
}

export default function UserActivityQuizTable(props: reportQuizActivity) {
  // const { value: loginValue } = useAppSelector(
  //   (state: RootState) => state.login
  // )
  // const { reportActivityContext } = useReportActivityStateContext()

  const [modalParams, setModalParams] = useState<ModalParams>({
    cid: 0,
    quiz_id: 0,
    ucid: 0,
    user_id: 0,
  })
  const [isOpenToggle, setIsOpenToggle] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<any>(null)

  const [filters, setFilters] = useState<any>(initialFilters)

  const [searchParams] = useSearchParams() // Use useSearchParams to get query parameters
  const closeModal = () => setIsOpenToggle(false)

  const user_id = Number(searchParams.get('user_id'))
  const cid = Number(searchParams.get('cid'))
  const ucid = Number(searchParams.get('ucid'))

  console.log({ user_id, cid, ucid, searchParams, modalParams })

  // APi
  const { currentData, refetch, isError, isFetching }: any =
    useUserActivityQuizReportQuery(
      new URLSearchParams({
        user_id,
        cid,
        ucid,
        ...filters,
      }).toString(),
      {
        refetchOnMountOrArgChange: true,
      }
    )

  console.log({ currentData: currentData?.response?.count })
  const topicsData = React.useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? currentData?.response?.data
      : []
  }, [currentData?.response])

  const topicsCount = React.useMemo(() => {
    return currentData?.response?.count ? currentData?.response?.count : 0
  }, [currentData])
  console.log({ topicsData, topicsCount })

  const handleQuizId = (quiz_id: number) => {
    setModalParams((prev) => ({
      ...prev,
      quiz_id,
      user_id,
      cid,
      ucid,
    }))
    setIsOpenToggle(true)
  }
  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'quiz_id',
      header: '	Quiz Id',
      cell: ({ row }) => {
        return (
          <>
            <div className="flex items-center gap-4   relative w-fit">
              <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger className=" w-full">
                      {row?.original?.quiz_id}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-normal">{row?.original?.quiz_id}</p>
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
      accessorKey: 'name',
      header: 'Quiz Name',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4   relative w-fit">
            <div className="w-full relative text-ellipsis whitespace-nowrap overflow-hidden">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" w-full">
                    {customTruncateHandler(row?.original?.name, 40)}
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">{row?.original?.name}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'score',
      header: 'Score',
      cell: ({ row }) => {
        return (
          <div className="flex items-center text-center justify-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden">
            {row?.original?.score}
          </div>
        )
      },
    },
    {
      accessorKey: 'detail',
      header: 'Detail',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 relative">
            <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden capitalize">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className=" w-full">
                    <Button
                      className="bg-transparent text-gray-700"
                      onClick={() => handleQuizId(row?.original?.quiz_id)}
                    >
                      <i className="fa-regular fa-eye" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal">Quiz Details</p>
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
      header: 'Date Started',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden capitalize">
            {formatDateTime(row?.original?.start_time)}
          </div>
        )
      },
    },

    {
      accessorKey: 'end_time',
      header: 'Date Completed',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-4 text-ellipsis whitespace-nowrap overflow-hidden capitalize">
            {formatDateTime(row?.original?.end_time)}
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
      (item: Resources) => [
        item.quiz_id,
        item.name,
        item.score,
        formatDateTime(item.start_time),
        formatDateTime(item.end_time),
      ]
    )

    exportToExcel(exportFileHeaders, formatData, 'Quiz Report')
  }
  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      <div className="flex items-center justify-between my-2">
        <div className=" text-4xl font-semibold capitalize">
          {/* <Modal isOpen={isOpenToggle} onClose={closeModal}> */}
          <Dialog open={isOpenToggle} onOpenChange={() => closeModal()}>
            <DialogContent className="sm:max-w-[900px] max-h-[80vh] min-      w-[90%] overflow-hidden">
              <DialogHeader>
                {/* <DialogTitle className="text-xl font-bold">Time Analysis Report: {userData?.full_name}</DialogTitle> */}
              </DialogHeader>
              <QuizDetailTable
                user_id={modalParams?.user_id}
                cid={modalParams?.cid}
                ucid={modalParams?.ucid}
                quiz_id={modalParams?.quiz_id}
              />
            </DialogContent>
          </Dialog>
          {/* </Modal> */}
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
