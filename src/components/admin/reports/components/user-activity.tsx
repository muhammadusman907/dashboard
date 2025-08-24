'use client'
import { useState, useMemo } from 'react'
import { Card, CardContent } from '../../../ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs'
import { Button } from '../../../ui/button'
import { Input } from '../../../ui/input'
import { Badge } from '../../../ui/Badge'
import {
  Search,
  User,
  Calendar,
  Award,
  CheckCircle,
  MinusCircle,
  FileClock,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
} from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../ui/select'
import { Eye, Clock } from 'lucide-react'
import { customTruncateHandler, formatDateTime } from '../../../utils/helper'
import { useSearchParams } from 'react-router-dom'
import { useUserActivityQuizLessonTopicQuery } from '../../../../app/services/user-activity'
import { DynamicDataTable } from '../../../ui/table/table'
import QuizDetailTable from '../../../common/tables/quiz-detail-table'
import { Dialog, DialogContent, DialogHeader } from '../../../ui/dialog'

const initialFilters: any = {
  // first: 0,
  // rows: 10,
}

const safeValue = (value: any, fallback = 'N/A') => {
  if (
    value === null ||
    value === undefined ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  ) {
    return fallback
  }
  return value
}

// Format seconds to HH:MM:SS
const formatTimeFromSeconds = (seconds: string | number) => {
  const secs = Number.parseInt(seconds.toString(), 10)
  if (isNaN(secs)) return '00:00:00'
  const hours = Math.floor(secs / 3600)
  const minutes = Math.floor((secs % 3600) / 60)
  const remainingSeconds = secs % 60
  return `${hours.toString().padStart(2, '0')}h : ${minutes.toString().padStart(2, '0')}m : ${remainingSeconds.toString().padStart(2, '0')}s`
}

const UserActivity = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('lessons')
  const [searchParams] = useSearchParams()
  const [filters] = useState<any>(initialFilters)

  // Pagination states
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(0)

  const user_id = Number(searchParams.get('user_id'))
  const cid = Number(searchParams.get('cid'))
  const ucid = Number(searchParams.get('ucid'))

  const [modalParams, setModalParams] = useState<{
    quiz_id: number | null
    user_id: number
    cid: number
    ucid: number
  }>({
    quiz_id: null,
    user_id,
    cid,
    ucid,
  })

  const [isOpenToggle, setIsOpenToggle] = useState(false)
  const [sortConfig, setSortConfig] = useState<{
    key: string
    direction: 'asc' | 'desc'
  } | null>(null)

  const handleQuizDetailOpen = (quiz_id: number) => {
    setModalParams((prev) => ({
      ...prev,
      quiz_id,
    }))
    setIsOpenToggle(true)
  }

  const closeModal = () => setIsOpenToggle(false)

  // Fetch user activity data
  const { currentData, isFetching, isError } =
    useUserActivityQuizLessonTopicQuery(
      { user_id, course_id: cid, user_course_id: ucid, ...filters },
      { refetchOnMountOrArgChange: false }
    )

  // Find specific user course enrollment
  const currentUserCourse = currentData?.response?.userCourseData

  // Extract data from response
  const lessons = currentData?.response?.lessons || []
  const topics = currentData?.response?.topics || []
  const quizzes = currentData?.response?.quiz || []

  // Filter data based on search term
  const filteredTopics = useMemo(() => {
    return topics.filter(
      (topic: any) =>
        topic.topic_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        topic.lesson_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm, topics])

  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson: any) =>
      lesson.lesson_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm, lessons])

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((quiz: any) =>
      quiz.quiz_title?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm, quizzes])

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc'
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === 'asc'
    ) {
      direction = 'desc'
    }
    setSortConfig({ key, direction })
    setCurrentPage(0) // Reset to first page when sorting changes
  }

  // // Apply sorting to the current data
  // const getSortedData = (data: any[]) => {
  //   if (!sortConfig) return data

  //   return [...data].sort((a, b) => {
  //     // Handle nested properties
  //     const aValue = sortConfig.key.includes('.')
  //       ? sortConfig.key.split('.').reduce((obj, key) => obj?.[key], a)
  //       : a[sortConfig.key]

  //     const bValue = sortConfig.key.includes('.')
  //       ? sortConfig.key.split('.').reduce((obj, key) => obj?.[key], b)
  //       : b[sortConfig.key]

  //     if (typeof aValue === 'string' && typeof bValue === 'string') {
  //       return sortConfig.direction === 'asc'
  //         ? aValue
  //             .trim()
  //             .toLowerCase()
  //             .localeCompare(bValue.trim().toLowerCase())
  //         : bValue
  //             .trim()
  //             .toLowerCase()
  //             .localeCompare(aValue.trim().toLowerCase())
  //     }
  //     if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
  //     if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
  //     return 0
  //   })
  // }
  const getSortedData = (data: any[]) => {
    if (!sortConfig) return data

    return [...data].sort((a, b) => {
      const aValue = sortConfig.key.includes('.')
        ? sortConfig.key.split('.').reduce((obj, key) => obj?.[key], a)
        : a[sortConfig.key]

      const bValue = sortConfig.key.includes('.')
        ? sortConfig.key.split('.').reduce((obj, key) => obj?.[key], b)
        : b[sortConfig.key]

      // ✅ Force numeric sort for timer (or anything numeric-like)
      const parseIfNumber = (val: any) => {
        if (val === null || val === undefined) return 0
        if (!isNaN(val)) return Number(val)
        return val
      }

      const aParsed = parseIfNumber(aValue)
      const bParsed = parseIfNumber(bValue)

      if (typeof aParsed === 'string' && typeof bParsed === 'string') {
        return sortConfig.direction === 'asc'
          ? aParsed
              .trim()
              .toLowerCase()
              .localeCompare(bParsed.trim().toLowerCase())
          : bParsed
              .trim()
              .toLowerCase()
              .localeCompare(aParsed.trim().toLowerCase())
      }

      if (aParsed < bParsed) return sortConfig.direction === 'asc' ? -1 : 1
      if (aParsed > bParsed) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }

  // Get current data based on active tab and apply sorting
  const getCurrentData = () => {
    let data: any = []
    switch (activeTab) {
      case 'lessons':
        data = filteredLessons
        break
      case 'topics':
        data = filteredTopics
        break
      case 'quizzes':
        data = filteredQuizzes
        break
      default:
        data = []
    }
    return getSortedData(data)
  }

  const currentData_pagination = getCurrentData()
  const totalItems = currentData_pagination.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const startIndex = currentPage * pageSize
  const endIndex = startIndex + pageSize
  const paginatedData = currentData_pagination.slice(startIndex, endIndex)
  // Get current data based on active tab
  // const getCurrentData = () => {
  //   switch (activeTab) {
  //     case 'lessons':
  //       return filteredLessons
  //     case 'topics':
  //       return filteredTopics
  //     case 'quizzes':
  //       return filteredQuizzes
  //     default:
  //       return []
  //   }
  // }

  // const currentData_pagination = getCurrentData()
  // const totalItems = currentData_pagination.length
  // const totalPages = Math.ceil(totalItems / pageSize)
  // const startIndex = currentPage * pageSize
  // const endIndex = startIndex + pageSize
  // const paginatedData = currentData_pagination.slice(startIndex, endIndex)

  // Reset to first page when tab changes or search changes
  const handleTabChange = (value: string) => {
    setActiveTab(value)
    setCurrentPage(0)
  }

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    setCurrentPage(0)
  }

  const handlePageSizeChange = (value: string) => {
    setPageSize(Number(value))
    setCurrentPage(0)
  }

  // Pagination component
  const PaginationControls = () => (
    <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-slate-200">
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <span>Show</span>
        <Select
          value={pageSize.toString()}
          onValueChange={handlePageSizeChange}
        >
          <SelectTrigger className="w-20 h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="25">25</SelectItem>
            <SelectItem value="50">50</SelectItem>
            <SelectItem value="100">100</SelectItem>
          </SelectContent>
        </Select>
        <span>of {totalItems} entries</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="text-sm text-slate-600">
          Page {currentPage + 1} of {totalPages || 1}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(0)}
            disabled={currentPage === 0}
            className="h-8 w-8 p-0"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 0}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(totalPages - 1)}
            disabled={currentPage >= totalPages - 1}
            className="h-8 w-8 p-0"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )

  const getStatusProps = (status?: string, isActive?: boolean) => {
    if (!isActive) {
      return {
        text: 'Expired',
        icon: <XCircle className="h-3 w-3 mr-1.5" />,
        className:
          'bg-red-50 text-red-700 border border-red-200 font-semibold px-3 py-1',
      }
    }
    switch (status?.toLowerCase()) {
      case 'complete':
        return {
          text: 'Complete',
          icon: <CheckCircle className="h-3 w-3 mr-1.5" />,
          className:
            'bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold px-3 py-1',
        }
      case 'progress':
        return {
          text: 'In Progress',
          icon: <Clock className="h-3 w-3 mr-1.5" />,
          className:
            'bg-blue-50 text-blue-700 border border-blue-200 font-semibold px-3 py-1',
        }
      case 'not started':
        return {
          text: 'Not Started',
          icon: <MinusCircle className="h-3 w-3 mr-1.5" />,
          className:
            'bg-gray-50 text-gray-700 border border-gray-200 font-semibold px-3 py-1',
        }
      case 'exam pending':
        return {
          text: 'Exam Pending',
          icon: <FileClock className="h-3 w-3 mr-1.5" />,
          className:
            'bg-yellow-50 text-yellow-700 border border-yellow-200 font-semibold px-3 py-1',
        }
      default:
        return {
          text: status || 'Unknown',
          icon: <CheckCircle className="h-3 w-3 mr-1.5" />,
          className:
            'bg-slate-50 text-slate-700 border border-slate-200 font-semibold px-3 py-1',
        }
    }
  }

  const { text, icon, className } = getStatusProps(
    currentUserCourse?.status,
    currentUserCourse?.is_active
  )

  // Loading state
  if (isFetching) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-3"></div>
          <p className="text-slate-600 text-sm">Loading...</p>
        </div>
      </div>
    )
  }
  const lessonColumns: ColumnDef<any>[] = [
    {
      accessorKey: 'lesson_name',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('sort_index')}
        >
          Lesson Name
          {sortConfig?.key === 'sort_index' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 300,
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="text-left">
              <span className="font-medium text-slate-900 leading-tight cursor-auto">
                {customTruncateHandler(safeValue(row.original.lesson_name), 45)}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p>{safeValue(row.original.lesson_name)}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      accessorKey: 'lesson_status',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('lesson_status')}
        >
          Status
          {sortConfig?.key === 'lesson_status' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 120,
      cell: ({ row }) => (
        <Badge
          variant="secondary"
          className="bg-emerald-50 text-emerald-700 border-emerald-200 font-medium px-2 py-1"
        >
          {safeValue(row.original.lesson_status)}
        </Badge>
      ),
    },
    {
      accessorKey: 'completed_topic_count',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('completed_topic_count')}
        >
          Progress
          {sortConfig?.key === 'completed_topic_count' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="bg-slate-100 text-slate-700 px-2 py-1 rounded font-medium">
            {safeValue(row.original.completed_topic_count, '0')}/
            {safeValue(row.original.topic_count, '0')}
          </div>
        </div>
      ),
    },
  ]

  const topicColumns: ColumnDef<any>[] = [
    {
      accessorKey: 'lesson_name',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('sort_index')}
        >
          Lesson Name
          {sortConfig?.key === 'sort_index' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 200,
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="text-left">
              <span className="font-medium transition-colors text-sm cursor-auto text-nowrap cursor-auto">
                {customTruncateHandler(
                  safeValue(row.original.lesson_name),
                  100
                )}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p>{safeValue(row.original.lesson_name)}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      accessorKey: 'topic_title',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('topic_title')}
        >
          Topic Name
          {sortConfig?.key === 'topic_title' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 250,
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="text-left">
              <span className="font-medium text-slate-900 text-sm leading-tight text-nowrap cursor-auto">
                {customTruncateHandler(safeValue(row.original.topic_title), 35)}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p>{safeValue(row.original.topic_title)}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      accessorKey: 'topic_status',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('topic_status')}
        >
          Status
          {sortConfig?.key === 'topic_status' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 100,
      cell: ({ row }) => (
        <Badge
          variant="secondary"
          className="bg-emerald-50 text-emerald-700 border-emerald-200 font-medium px-2 py-1"
        >
          {safeValue(row.original.topic_status)}
        </Badge>
      ),
    },
    {
      accessorKey: 'total_duration',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('total_duration')}
        >
          Time Spent
          {sortConfig?.key === 'total_duration' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 130,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2 py-1 rounded font-mono text-nowrap">
          <Clock className="h-3 w-3" />
          <span>
            {formatTimeFromSeconds(safeValue(row.original.total_duration, '0'))}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'timer',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('timer')}
        >
          Player Time
          {sortConfig?.key === 'timer' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 130,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 bg-purple-50 text-purple-700 px-2 py-1 rounded font-mono text-nowrap">
          <Clock className="h-3 w-3" />
          <span>
            {formatTimeFromSeconds(safeValue(row.original.timer, '0'))}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'topic_started_date',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('topic_started_date')}
        >
          Started
          {sortConfig?.key === 'topic_started_date' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-nowrap">
          <Calendar className="h-3 w-3" />
          <span>
            {safeValue(row.original.topic_started_date) !== 'N/A'
              ? formatDateTime(safeValue(row.original.topic_started_date))
              : 'N/A'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'topic_completion_date',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('topic_completion_date')}
        >
          Ended
          {sortConfig?.key === 'topic_completion_date' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-nowrap">
          <Calendar className="h-3 w-3" />
          <span>
            {safeValue(row.original.topic_completion_date) !== 'N/A'
              ? formatDateTime(safeValue(row.original.topic_completion_date))
              : 'N/A'}
          </span>
        </div>
      ),
    },
  ]

  const quizColumns = (
    handleQuizDetailOpen: (quiz_id: number) => void
  ): ColumnDef<any>[] => [
    // {
    //   accessorKey: 'quiz_id',
    //   header: 'Quiz ID',
    //   size: 80,
    //   cell: ({ row }) => (
    //     <TooltipProvider>
    //       <Tooltip>
    //         <TooltipTrigger>
    //           <span className="font-medium transition-colors text-sm">
    //             #{safeValue(row.original.quiz_id)}
    //           </span>
    //         </TooltipTrigger>
    //         <TooltipContent>
    //           <p>Quiz ID: {safeValue(row.original.quiz_id)}</p>
    //         </TooltipContent>
    //       </Tooltip>
    //     </TooltipProvider>
    //   ),
    // },
    {
      accessorKey: 'quiz_title',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('quiz_title')}
        >
          Quiz Name
          {sortConfig?.key === 'quiz_title' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 300,
      cell: ({ row }) => (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger className="text-left">
              <span className="font-medium text-slate-900 text-sm leading-tight">
                {customTruncateHandler(safeValue(row.original.quiz_title), 40)}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p>{safeValue(row.original.quiz_title)}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      accessorKey: 'score',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('score')}
        >
          Score
          {sortConfig?.key === 'score' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 100,
      cell: ({ row }) => {
        const score = Number.parseInt(safeValue(row.original.score, '0'), 10)
        const scoreColor =
          score >= 70
            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
            : score >= 50
              ? 'text-amber-700 bg-amber-50 border-amber-200'
              : 'text-red-700 bg-red-50 border-red-200'
        return (
          <div className="flex ">
            <div
              className={`px-2 py-1 rounded border font-semibold ${scoreColor} transition-all duration-200`}
            >
              {score}%
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: 'detail',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('detail')}
        >
          Detail
          {sortConfig?.key === 'detail' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 80,
      cell: ({ row }) => (
        <div className="flex">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 border border-transparent hover:border-indigo-300 hover:bg-indigo-100 transition-all duration-200 rounded"
                  onClick={() => handleQuizDetailOpen(row.original.quiz_id)}
                >
                  <Eye className="h-3.5 w-3.5 text-indigo-600" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>View Details</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      ),
    },
    {
      accessorKey: 'date_started',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('date_started')}
        >
          Date Started
          {sortConfig?.key === 'date_started' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3 w-3" />
          <span>
            {safeValue(row.original.date_started) !== 'N/A'
              ? formatDateTime(safeValue(row.original.date_started))
              : 'N/A'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'date_completed',
      enableSorting: false,
      header: () => (
        <div
          className="flex items-center cursor-pointer"
          onClick={() => handleSort('date_completed')}
        >
          Date Completed
          {sortConfig?.key === 'date_completed' ? (
            sortConfig.direction === 'asc' ? (
              <i className="fa-solid fa-arrow-up-wide-short ms-2"></i>
            ) : (
              <i className="fa-solid fa-arrow-down-wide-short ms-2"></i>
            )
          ) : (
            <ChevronsUpDown className="h-4 w-4 ms-2" />
          )}
        </div>
      ),
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3 w-3" />
          <span>
            {safeValue(row.original.date_completed) !== 'N/A'
              ? formatDateTime(safeValue(row.original.date_completed))
              : 'N/A'}
          </span>
        </div>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white shadow-sm border border-slate-200 rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <User className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">
              {safeValue(currentUserCourse?.full_name)}
            </h1>
          </div>
        </div>

        {/* Course Information Grid */}
        <div className="bg-white">
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
              {/* Course */}
              <div className="space-y-2">
                <div className="font-semibold text-slate-500 capitalize tracking-wider">
                  Course Name
                </div>
                <div className="font-semibold text-slate-900 text-sm leading-tight">
                  {safeValue(currentUserCourse?.course_name)}
                </div>
              </div>

              {/* Certificate */}
              <div className="space-y-2">
                <div className="font-semibold text-slate-500 capitalize tracking-wider">
                  Certificate Link
                </div>
                <div className="text-sm">
                  {currentUserCourse?.certificate_url ? (
                    <a
                      href={currentUserCourse.certificate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="link"
                        className="p-0 h-auto text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                      >
                        View Certificate
                      </Button>
                    </a>
                  ) : (
                    <span className="text-slate-400">Not Available</span>
                  )}
                </div>
              </div>

              {/* Started */}
              <div className="space-y-2">
                <div className="font-semibold text-slate-500 capitalize tracking-wider">
                  Start Date
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-900 text-sm font-medium">
                    {currentUserCourse?.start_time
                      ? formatDateTime(safeValue(currentUserCourse?.start_time))
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Completed */}
              <div className="space-y-2">
                <div className="font-semibold text-slate-500 capitalize tracking-wider">
                  End Date
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-900 text-sm font-medium">
                    {currentUserCourse?.end_time
                      ? formatDateTime(safeValue(currentUserCourse?.end_time))
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="font-semibold text-slate-500 capitalize tracking-wider">
                  Completion
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                  <span className="font-semibold text-emerald-600 text-sm">
                    {safeValue(currentUserCourse?.completion, '0')}%
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-semibold text-slate-500 capitalize tracking-wider">
                  Status
                </div>
                <div>
                  <Badge variant="secondary" className={className}>
                    {icon}
                    {text}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4">
        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="w-full"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-2">
            <div className="bg-white rounded-lg p-1 shadow-sm border border-slate-200">
              <TabsList className="grid w-fit grid-cols-3 gap-0.5 bg-transparent !p-2 !py-0">
                <TabsTrigger
                  value="lessons"
                  className="relative  data-[state=active]:shadow-sm transition-all duration-200 px-4 py-2 rounded-md text-sm font-medium data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-0.5 data-[state=active]:after:bg-indigo-400"
                >
                  Lessons
                </TabsTrigger>
                <TabsTrigger
                  value="topics"
                  className="relative  data-[state=active]:shadow-sm transition-all duration-200 px-4 py-2 rounded-md text-sm font-medium data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-0.5 data-[state=active]:after:bg-indigo-400"
                >
                  Topics
                </TabsTrigger>
                <TabsTrigger
                  value="quizzes"
                  className="relative  data-[state=active]:shadow-sm transition-all duration-200 px-4 py-2 rounded-md text-sm font-medium data-[state=active]:after:absolute data-[state=active]:after:bottom-0 data-[state=active]:after:left-0 data-[state=active]:after:right-0 data-[state=active]:after:h-0.5 data-[state=active]:after:bg-indigo-400"
                >
                  Quizzes
                </TabsTrigger>
              </TabsList>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <Input
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-9 w-full sm:w-64 h-9 border-slate-200 shadow-sm focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-150 rounded-md text-sm"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <TabsContent
              value="lessons"
              className="space-y-0 transition-opacity duration-200"
            >
              <Card className="shadow-sm border-slate-200 overflow-hidden">
                <CardContent className="p-0">
                  <DynamicDataTable
                    data={paginatedData}
                    columns={lessonColumns}
                    loading={isFetching}
                    error={isError}
                    filters={{ ...filters, rows: pageSize }}
                    isCard={false}
                  />
                </CardContent>
                <PaginationControls />
              </Card>
            </TabsContent>

            <TabsContent
              value="topics"
              className="space-y-0 transition-opacity duration-200"
            >
              <Card className="shadow-sm border-slate-200 overflow-hidden">
                <CardContent className="p-0">
                  <DynamicDataTable
                    data={paginatedData}
                    columns={topicColumns}
                    loading={isFetching}
                    error={isError}
                    filters={{ ...filters, rows: pageSize }}
                    isCard={false}
                  />
                </CardContent>
                <PaginationControls />
              </Card>
            </TabsContent>

            <TabsContent
              value="quizzes"
              className="space-y-0 transition-opacity duration-200"
            >
              <Card className="shadow-sm border-slate-200 overflow-hidden">
                <CardContent className="p-0">
                  <DynamicDataTable
                    data={paginatedData}
                    columns={quizColumns(handleQuizDetailOpen)}
                    loading={isFetching}
                    error={isError}
                    filters={{ ...filters, rows: pageSize }}
                    isCard={false}
                  />
                  {isOpenToggle && (
                    <Dialog
                      open={isOpenToggle}
                      onOpenChange={() => closeModal()}
                    >
                      <DialogContent className="sm:max-w-[900px] max-h-[80vh] min-w-[90%] overflow-hidden">
                        <DialogHeader>
                          {/* <DialogTitle className="text-xl font-bold">Time Analysis Report: {userData?.full_name}</DialogTitle> */}
                        </DialogHeader>
                        <QuizDetailTable
                          user_id={modalParams?.user_id}
                          cid={modalParams?.cid}
                          ucid={modalParams?.ucid}
                          quiz_id={modalParams?.quiz_id || 0}
                        />
                      </DialogContent>
                    </Dialog>
                  )}
                </CardContent>
                <PaginationControls />
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}

export default UserActivity
