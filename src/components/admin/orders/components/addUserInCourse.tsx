'use client'

import type React from 'react'
import { useState, useMemo, useEffect } from 'react'
import { Tabs, TabsContent } from '../../../ui/tabs'
import { Button } from '../../../ui/button'
import { Input } from '../../../ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/table'
import { Progress } from '../../../ui/progress'
import { Checkbox } from '../../../ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../../ui/dialog'
import { Badge } from '../../../ui/Badge'
import { Alert, AlertDescription } from '../../../ui/alert'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../../../ui/collapsible'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import {
  Users,
  UserPlus,
  ArrowLeftRight,
  CheckCircle2,
  AlertCircle,
  Plus,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Upload,
  Search,
  Info,
  Trash2,
  Download,
  FileText,
  UserCheck,
  Clock,
  Target,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Lock,
} from 'lucide-react'
import { useParams } from 'react-router-dom'
import { useOrdersBycourseQuery } from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import type { RootState } from '../../../../app/store'
import { useForm, useFieldArray } from 'react-hook-form'
import {
  useOrderAddUserMutation,
  useOrderSwapUserMutation,
} from '../../../../app/services/orders'
import { toast } from '../../../ui/use-toast'
import Papa from 'papaparse'

// Types (keeping existing types)
interface Employee {
  user_id: number
  order_id: number
  full_name: string
  first_name: string
  last_name: string
  email: string
  completion?: number
  id?: number
  enrolled?: boolean
  status?: string
}

interface AllUserData {
  result: Employee[]
}

interface CourseOrder {
  id: number
  seats_bought: number
  user_assigned: number
  course_name: string
  course_id: number
  order_id: number
  order_date: string
}

type OrderStats = {
  selectedOrder: CourseOrder | null
  totalSeatsBought: number
  totalUsersAssigned: number
}

type FormData = {
  employees: { firstName: string; lastName: string; email: string }[]
}

export interface OrdersByCourseResponse {
  response: {
    userCourseData: Employee[]
    coursesPromise: CourseOrder[]
    allUsersData: AllUserData
  }
}

// Enhanced Header Component with better messaging
const EnhancedHeader = ({
  courseName,
  stats,
  showSelection,
  activeTab,
  setActiveTab,
  options,
  onBackToSelection,
  availableSeats,
}: {
  courseName: string
  stats: OrderStats
  showSelection: boolean
  activeTab: string
  setActiveTab: (tab: string) => void
  options: any[]
  onBackToSelection: () => void
  availableSeats: number
  availableEmployeesCount: number
}) => (
  <div className="mb-4">
    {/* Course Info with enhanced messaging */}
    <div className="border rounded-lg p-2 sm:p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 mb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 bg-blue-100 rounded-lg">
            <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
          </div>
          <div>
            <h1 className="font-semibold text-base sm:text-lg text-blue-800 line-clamp-1">
              {courseName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-blue-700 mt-1">
              <span className="flex items-center gap-1">
                <Target className="h-3 w-3" />
                {stats.totalSeatsBought} Total Seats
              </span>
              <span className="flex items-center gap-1">
                <UserCheck className="h-3 w-3" />
                {stats.totalUsersAssigned} Assigned
              </span>
              <Badge
                className={`text-xs flex items-center gap-1 ${
                  availableSeats > 0
                    ? 'bg-green-100 text-green-800 hover:bg-green-200'
                    : 'bg-red-100 text-red-800 hover:bg-red-200'
                }`}
              >
                <Clock className="h-3 w-3" />
                {availableSeats} Available
              </Badge>
            </div>
          </div>
        </div>
        {!showSelection && (
          <Button
            variant="outline"
            onClick={onBackToSelection}
            className="flex items-center gap-2 h-8 px-3 text-xs sm:text-sm bg-white/80 hover:bg-white self-start sm:self-auto mt-2 sm:mt-0"
          >
            <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
            Back to Options
          </Button>
        )}
      </div>
    </div>

    {/* Selection Screen with enhanced cards */}
    {showSelection && (
      <div className="bg-white rounded-lg border shadow-sm p-3 sm:p-4">
        <div className="text-center mb-3 sm:mb-4">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1 sm:mb-2">
            Choose an Action
          </h3>
          <p className="text-xs sm:text-sm text-gray-600">
            Select how you&apos;d like to manage course participants
          </p>
        </div>

        <TooltipProvider>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            {options.map((option) => {
              const isDisabled = option.disabled
              const tooltipMessage = option.tooltipMessage

              return (
                <Tooltip key={option.value}>
                  <TooltipTrigger asChild>
                    <div
                      className={`group border-2 rounded-xl p-3 sm:p-4 transition-all duration-200 ${
                        isDisabled
                          ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                          : `cursor-pointer hover:shadow-md ${
                              activeTab === option.value
                                ? 'border-blue-500 bg-blue-50 shadow-md'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }`
                      }`}
                      onClick={() => !isDisabled && setActiveTab(option.value)}
                    >
                      <div className="text-center">
                        <div
                          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl ${
                            isDisabled ? 'bg-gray-400' : option.color
                          } text-white flex items-center justify-center mx-auto mb-2 sm:mb-3 ${
                            !isDisabled && 'group-hover:scale-105'
                          } transition-transform shadow-lg relative`}
                        >
                          <option.icon className="h-6 w-6 sm:h-7 sm:w-7" />
                          {isDisabled && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl">
                              <Lock className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                        <h4
                          className={`font-semibold text-sm sm:text-base mb-1 sm:mb-2 ${
                            isDisabled ? 'text-gray-500' : 'text-gray-900'
                          }`}
                        >
                          {option.label}
                        </h4>
                        <p
                          className={`h-auto sm:h-10 text-xs sm:text-sm mb-2 sm:mb-3 leading-relaxed ${
                            isDisabled ? 'text-gray-400' : 'text-gray-600'
                          }`}
                        >
                          {option.description}
                        </p>
                        <Button
                          className={`w-full h-7 sm:h-8 text-xs sm:text-sm font-medium shadow-sm transition-shadow ${
                            isDisabled
                              ? 'bg-gray-400 hover:bg-gray-400 cursor-not-allowed'
                              : `${option.buttonColor} hover:shadow-md`
                          }`}
                          onClick={() =>
                            !isDisabled && setActiveTab(option.value)
                          }
                          disabled={isDisabled}
                        >
                          {option.buttonText}
                        </Button>
                      </div>
                    </div>
                  </TooltipTrigger>
                  {isDisabled && tooltipMessage && (
                    <TooltipContent>
                      <p className="max-w-xs text-xs sm:text-sm">
                        {tooltipMessage}
                      </p>
                    </TooltipContent>
                  )}
                </Tooltip>
              )
            })}
          </div>
        </TooltipProvider>
      </div>
    )}
  </div>
)

// Success Modal Component with enhanced messaging
const SuccessModal = ({
  isOpen,
  onClose,
  title,
  message,
  details,
}: {
  isOpen: boolean
  onClose: () => void
  title: string
  message: string
  details?: string
}) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogContent className="sm:max-w-md max-w-[90%] p-4 sm:p-6">
      <DialogHeader className="text-center">
        <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mb-3 sm:mb-4 shadow-lg">
          <CheckCircle2 className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
        </div>
        <DialogTitle className="text-lg sm:text-xl font-semibold text-gray-900">
          {title}
        </DialogTitle>
        <DialogDescription className="text-sm text-gray-600 mt-1 sm:mt-2">
          {message}
        </DialogDescription>
        {details && (
          <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs sm:text-sm text-green-800">{details}</p>
          </div>
        )}
      </DialogHeader>
      <div className="flex gap-3 mt-4 sm:mt-6">
        <Button
          onClick={onClose}
          className="flex-1 bg-green-600 hover:bg-green-700 shadow-sm text-sm"
        >
          <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
          Continue
        </Button>
      </div>
    </DialogContent>
  </Dialog>
)

// Enhanced Employee Row Component
const EnhancedEmployeeRow = ({
  employee,
  selected,
  onSelect,
  isEnrolled,
}: {
  employee: Employee
  selected: boolean
  onSelect: (checked: boolean) => void
  isEnrolled: boolean
}) => (
  <TableRow
    className={`hover:bg-gray-50 h-10 sm:h-12 transition-colors ${isEnrolled ? 'bg-green-50/30' : ''}`}
  >
    <TableCell className="p-1 sm:p-2 w-6 sm:w-8">
      <Checkbox
        disabled={isEnrolled}
        checked={selected || isEnrolled}
        onCheckedChange={onSelect}
        className="border-gray-400 data-[state=checked]:bg-black data-[state=checked]:border-black"
      />
    </TableCell>
    <TableCell className="p-1 sm:p-2 font-medium text-gray-900 text-xs sm:text-sm whitespace-nowrap">
      {employee.full_name}
    </TableCell>
    <TableCell className="p-1 sm:p-2 text-gray-600 text-xs sm:text-sm whitespace-nowrap">
      {employee.email}
    </TableCell>
    <TableCell className="p-1 sm:p-2">
      {employee.completion !== undefined ? (
        <div className="flex items-center gap-1 sm:gap-2">
          <Progress
            indicatorColor="bg-primary"
            value={employee.completion}
            className="w-12 sm:w-16 h-1 sm:h-1.5"
          />
          <span className="text-xs font-medium text-gray-700 w-6 sm:w-8">
            {employee.completion}%
          </span>
        </div>
      ) : (
        <span className="text-gray-400 text-xs sm:text-sm">-</span>
      )}
    </TableCell>
    <TableCell className="p-1 sm:p-2">
      <Badge
        className={
          isEnrolled
            ? 'bg-emerald-100 text-emerald-800 text-xs px-1.5 sm:px-2 py-0.5 border border-emerald-200 whitespace-nowrap'
            : 'bg-blue-100 text-blue-800 text-xs px-1.5 sm:px-2 py-0.5 border border-blue-200 whitespace-nowrap'
        }
      >
        {isEnrolled ? (
          <>
            <UserCheck className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5 sm:mr-1" />
            {employee.completion === 0 ? 'Enrolled' : 'In Progress'}
          </>
        ) : (
          <>
            <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5 sm:mr-1" />
            Available
          </>
        )}
      </Badge>
    </TableCell>
  </TableRow>
)

// Enhanced Step Indicator
const EnhancedStepIndicator = ({
  step,
  title,
  isActive,
  isCompleted,
}: {
  step: number
  title: string
  isActive: boolean
  isCompleted: boolean
}) => (
  <div className="flex items-center gap-1 sm:gap-2">
    <div
      className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium transition-all ${
        isActive
          ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-md'
          : isCompleted
            ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md'
            : 'bg-gray-200 text-gray-600'
      }`}
    >
      {isCompleted ? <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4" /> : step}
    </div>
    <span
      className={`text-xs sm:text-sm font-medium ${
        isActive
          ? 'text-blue-600'
          : isCompleted
            ? 'text-green-600'
            : 'text-gray-500'
      }`}
    >
      {title}
    </span>
  </div>
)

// Main Professional Component
export const AddUserForm = () => {
  // State (keeping existing state)
  const [showSelection, setShowSelection] = useState(true)
  const [activeTab, setActiveTab] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([])
  const [orderStats, setOrderStats] = useState<OrderStats>({
    selectedOrder: null,
    totalSeatsBought: 0,
    totalUsersAssigned: 0,
  })
  const [selectedCurrentEmployee, setSelectedCurrentEmployee] =
    useState<Employee | null>(null)
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedReplacementEmployee, setSelectedReplacementEmployee] =
    useState<Employee | null>(null)
  const [swapSearchTerm, setSwapSearchTerm] = useState('')
  const [isEnrolledOpen, setIsEnrolledOpen] = useState(false)

  // Enhanced state for better UX
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [successMessage, setSuccessMessage] = useState({
    title: '',
    message: '',
    details: '',
  })
  const [isProcessing, setIsProcessing] = useState(false)

  // Hooks (keeping existing hooks)
  const { course_id, id } = useParams()
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [orderAddUser, { isLoading }] = useOrderAddUserMutation()
  const [orderSwapUser, { isLoading: orderSwapLoading }] =
    useOrderSwapUserMutation()

  const {
    currentData: ordersByCourse,
    refetch: refetchOrdersByCourse,
    isFetching: orderByCourseLoading,
  } = useOrdersBycourseQuery(
    { id, user_id: Number(loginValue?.id), course_id },
    { refetchOnMountOrArgChange: true }
  )

  const {
    control,
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      employees: [{ firstName: '', lastName: '', email: '' }],
    },
  })
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'employees',
  })
  console.log(errors)
  // Derived data (keeping existing logic)
  const courseOrders = ordersByCourse?.response?.coursesPromise || []
  const userCourseData = ordersByCourse?.response?.userCourseData || []
  const workerListing = ordersByCourse?.response?.allUsersData || []

  const workerList = useMemo(() => {
    const assignedUserIds = userCourseData.map((user: any) => user.user_id)
    if (
      workerListing &&
      !Array.isArray(workerListing) &&
      workerListing.result
    ) {
      return workerListing.result.filter(
        (worker: any) => !assignedUserIds.includes(worker.user_id)
      )
    }
    return []
  }, [workerListing, userCourseData])

  const availableEmployees = useMemo(() => workerList, [workerList])
  const enrolledEmployees = useMemo(
    () => (Array.isArray(userCourseData) ? userCourseData : []),
    [userCourseData]
  )

  // Calculate available seats
  const availableSeats = useMemo(() => {
    return orderStats.totalSeatsBought - orderStats.totalUsersAssigned
  }, [orderStats])

  // Check if all enrolled employees have started the course
  const allEmployeesStarted = useMemo(() => {
    return (
      enrolledEmployees.length > 0 &&
      enrolledEmployees.every(
        (emp) => (emp.completion || 0) > 0 || emp.status === 'in progress'
      )
    )
  }, [enrolledEmployees])

  const filteredAvailableEmployees = useMemo(() => {
    if (!swapSearchTerm) return availableEmployees
    return availableEmployees.filter(
      (employee) =>
        (employee.full_name || '')
          .toLowerCase()
          .includes(swapSearchTerm.toLowerCase()) ||
        (employee.email || '')
          .toLowerCase()
          .includes(swapSearchTerm.toLowerCase())
    )
  }, [swapSearchTerm, availableEmployees])

  const filteredAvailableForAssignment = useMemo(() => {
    if (!searchTerm) return availableEmployees
    return availableEmployees.filter(
      (employee) =>
        (employee.full_name || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (employee.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm, availableEmployees])

  const filteredEnrolledEmployees = useMemo(() => {
    if (!searchTerm) return enrolledEmployees
    return enrolledEmployees.filter(
      (employee) =>
        (employee.full_name || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (employee.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [searchTerm, enrolledEmployees])

  // Effects (keeping existing effects)
  useEffect(() => {
    if (!Array.isArray(courseOrders)) return
    const sortedOrders = [...courseOrders].sort(
      (a, b) =>
        new Date(a.order_date).getTime() - new Date(b.order_date).getTime()
    )
    const totalSeatsBought = sortedOrders.reduce(
      (acc, order) => acc + (order.seats_bought ?? 0),
      0
    )
    const totalUsersAssigned = sortedOrders.reduce(
      (acc, order) => acc + (order.user_assigned ?? 0),
      0
    )
    const selectedOrder = sortedOrders.find(
      (order) => (order.seats_bought ?? 0) > (order.user_assigned ?? 0)
    )
    setOrderStats({
      selectedOrder: selectedOrder || null,
      totalSeatsBought,
      totalUsersAssigned,
    })
  }, [courseOrders])

  // Navigation handlers
  const handleTabSelect = (tab: string) => {
    setActiveTab(tab)
    setShowSelection(false)
  }

  const handleBackToSelection = () => {
    setShowSelection(true)
    setActiveTab('')
    // Reset state
    setSelectedEmployees([])
    setSearchTerm('')
    setCurrentStep(1)
    setSelectedCurrentEmployee(null)
    setSelectedReplacementEmployee(null)
    setSwapSearchTerm('')
    reset({ employees: [{ firstName: '', lastName: '', email: '' }] })
  }

  const showSuccessMessage = (
    title: string,
    message: string,
    details?: string
  ) => {
    setSuccessMessage({ title, message, details: details || '' })
    setShowSuccessModal(true)
  }

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false)
    handleBackToSelection()
  }

  // Enhanced Handlers
  const handleSelectEmployee = (employeeId: number, checked: boolean) => {
    setSelectedEmployees((prev) =>
      checked ? [...prev, employeeId] : prev.filter((id) => id !== employeeId)
    )
  }

  const handleSelectAll = (checked: boolean) => {
    const availableIds = filteredAvailableForAssignment.map(
      (emp) => emp.user_id
    )
    setSelectedEmployees(checked ? availableIds : [])
  }

  const handleAddSelectedToCourse = async () => {
    if (selectedEmployees.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Selection Made',
        description:
          'Please select at least one employee to assign to the course.',
      })
      return
    }

    setIsProcessing(true)

    const availableOrders = [...courseOrders]
      .sort(
        (a, b) =>
          new Date(a.order_date).getTime() - new Date(b.order_date).getTime()
      )
      .filter((order) => (order.seats_bought || 0) > (order.user_assigned || 0))

    if (availableOrders.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Available Seats',
        description:
          'All course seats have been assigned. Please contact your administrator.',
      })
      setIsProcessing(false)
      return
    }

    const usersToAssign = [...selectedEmployees]
    const assignments: { order: CourseOrder; users: Employee[] }[] = []

    for (const order of availableOrders) {
      if (usersToAssign.length === 0) break
      const availableSeats =
        (order.seats_bought || 0) - (order.user_assigned || 0)
      if (availableSeats <= 0) continue

      const usersForThisOrder = usersToAssign.splice(0, availableSeats)
      const employeeDetails = usersForThisOrder
        .map((id) => availableEmployees.find((e) => e.user_id === id))
        .filter(Boolean) as Employee[]

      if (employeeDetails.length > 0) {
        assignments.push({ order, users: employeeDetails })
      }
    }

    if (usersToAssign.length > 0) {
      const totalAvailableSeats = availableOrders.reduce(
        (sum, order) =>
          sum + (order.seats_bought || 0) - (order.user_assigned || 0),
        0
      )
      toast({
        variant: 'destructive',
        title: 'Insufficient Seats Available',
        description: `Only ${totalAvailableSeats} seats are available. Please select ${totalAvailableSeats} or fewer employees.`,
      })
      setIsProcessing(false)
      return
    }

    try {
      for (const assignment of assignments) {
        const detailedUser = assignment.users.map((emp) => {
          return {
            userId: emp.user_id,
            first_name: emp.first_name,
            last_name: emp.last_name,
            email: emp.email,
            leader_id: loginValue?.id,
            course_id: course_id,
            order_id: assignment.order.order_id,
          }
        })

        await orderAddUser({
          detailedUser,
          course_id: course_id,
        }).unwrap()
      }

      await refetchOrdersByCourse()
      showSuccessMessage(
        'Employees Successfully Assigned!',
        `${selectedEmployees.length} employee(s) have been successfully assigned to the course.`,
        'They will receive email notifications with course access details shortly.'
      )
      setSelectedEmployees([])
    } catch (error: any) {
      console.error('Error adding users:', error)
      toast({
        variant: 'destructive',
        title: 'Assignment Failed',
        description:
          error?.data?.response?.message ||
          'Failed to assign employees. Please try again.',
      })
    } finally {
      setIsProcessing(false)
    }
  }

  // Enhanced CSV Upload Handler - populates form instead of direct import
  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    event.target.value = ''

    if (!file.name.endsWith('.csv')) {
      toast({
        variant: 'destructive',
        title: 'Invalid File Format',
        description: 'Please upload a valid CSV file (.csv format only).',
      })
      return
    }

    const totalAvailableSeats = courseOrders.reduce(
      (sum, order) =>
        sum + (order.seats_bought || 0) - (order.user_assigned || 0),
      0
    )

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Array<Record<string, string>>

        if (!data || data.length === 0) {
          toast({
            variant: 'destructive',
            title: 'Empty CSV File',
            description:
              'The uploaded CSV file contains no data. Please check your file and try again.',
          })
          return
        }

        if (
          !data[0]?.['First Name'] ||
          !data[0]?.['Last Name'] ||
          !data[0]?.['Email']
        ) {
          toast({
            variant: 'destructive',
            title: 'Invalid CSV Format',
            description:
              'CSV must contain columns: First Name, Last Name, Email. Please check the template.',
          })
          return
        }

        const validRows = data
          .map((row) => ({
            firstName: row['First Name']?.trim(),
            lastName: row['Last Name']?.trim(),
            email: row['Email']?.trim().toLowerCase(),
          }))
          .filter(
            (row) =>
              row.firstName &&
              row.lastName &&
              row.email &&
              /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)
          )

        if (validRows.length !== data.length) {
          toast({
            title: 'Some Rows Were Skipped',
            description: `${data.length - validRows.length} rows had invalid or incomplete data and were skipped.`,
          })
        }

        if (validRows.length === 0) {
          toast({
            variant: 'destructive',
            title: 'No Valid Employee Data',
            description:
              'No valid employee data found in the CSV file. Please check the format and try again.',
          })
          return
        }

        if (validRows.length > totalAvailableSeats) {
          toast({
            variant: 'destructive',
            title: 'Too Many Employees',
            description: `Only ${totalAvailableSeats} seats are available, but you're trying to add ${validRows.length} employees.`,
          })
          return
        }

        // Clear existing form and populate with CSV data
        // Fix for single entry issue - create a new array with the entries
        const newEmployees = validRows.map((row) => ({
          firstName: row.firstName,
          lastName: row.lastName,
          email: row.email,
        }))

        // Reset with the first entry
        reset({ employees: [newEmployees[0]] })

        // Add any additional entries
        if (newEmployees.length > 1) {
          for (let i = 1; i < newEmployees.length; i++) {
            append(newEmployees[i])
          }
        }

        toast({
          title: 'CSV Data Loaded Successfully!',
          description: `${validRows.length} employees have been loaded into the form. Review and submit when ready.`,
        })
      },
      error: (error) => {
        console.error('CSV parsing error:', error)
        toast({
          variant: 'destructive',
          title: 'CSV Processing Error',
          description:
            'Failed to process the CSV file. Please check the file format and try again.',
        })
      },
    })
  }

  const distributeUsersAcrossOrders = (users: any[], orders: CourseOrder[]) => {
    const availableOrders = [...orders]
      .sort(
        (a, b) =>
          new Date(a.order_date).getTime() - new Date(b.order_date).getTime()
      )
      .filter((order) => (order.seats_bought || 0) > (order.user_assigned || 0))

    const assignments: { order: CourseOrder; users: any[] }[] = []
    const remainingUsers = [...users]

    for (const order of availableOrders) {
      if (remainingUsers.length === 0) break
      const availableSeats =
        (order.seats_bought || 0) - (order.user_assigned || 0)
      const usersForThisOrder = remainingUsers.splice(0, availableSeats)
      if (usersForThisOrder.length > 0) {
        assignments.push({ order, users: usersForThisOrder })
      }
    }

    return { assignments, remainingUsers }
  }

  const handleFormSubmit = async (data: FormData) => {
    setIsProcessing(true)

    const users = data.employees
      .filter((emp) => emp.firstName && emp.lastName && emp.email)
      .map((emp) => ({
        firstName: emp.firstName.trim(),
        lastName: emp.lastName.trim(),
        email: emp.email.trim().toLowerCase(),
      }))

    if (users.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Valid Employees',
        description:
          'Please fill in at least one complete employee record (First Name, Last Name, Email).',
      })
      setIsProcessing(false)
      return
    }

    const totalAvailableSeats = courseOrders.reduce(
      (sum, order) =>
        sum + (order.seats_bought || 0) - (order.user_assigned || 0),
      0
    )

    if (users.length > totalAvailableSeats) {
      toast({
        variant: 'destructive',
        title: 'Not Enough Seats Available',
        description: `Only ${totalAvailableSeats} seats are available. Please remove ${users.length - totalAvailableSeats} employees.`,
      })
      setIsProcessing(false)
      return
    }

    const { assignments, remainingUsers } = distributeUsersAcrossOrders(
      users,
      courseOrders
    )

    if (remainingUsers.length > 0) {
      toast({
        variant: 'destructive',
        title: 'Seat Assignment Error',
        description: `Unable to assign all employees due to seat limitations. Please contact your administrator.`,
      })
      setIsProcessing(false)
      return
    }

    try {
      for (const assignment of assignments) {
        const detailedUser = assignment.users.map((emp) => ({
          first_name: emp.firstName,
          last_name: emp.lastName,
          email: emp.email,
          leader_id: loginValue?.id,
          course_id: course_id,
          order_id: assignment.order.order_id,
        }))

        await orderAddUser({
          detailedUser,
          course_id: course_id,
        }).unwrap()
      }

      await refetchOrdersByCourse()
      showSuccessMessage(
        'New Employees Added Successfully!',
        `${users.length} new employee(s) have been successfully added and assigned to the course.`,
        'They will receive welcome emails with their course access information.'
      )
      reset({ employees: [{ firstName: '', lastName: '', email: '' }] })
    } catch (error: any) {
      console.error(error)
      toast({
        variant: 'destructive',
        title: 'Employee Addition Failed',
        description:
          error?.data?.response?.message ||
          'Failed to add new employees. Please try again.',
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const downloadCsvTemplate = () => {
    const csvContent =
      'First Name,Last Name,Email\nJohn,Doe,john.doe@company.com\nJane,Smith,jane.smith@company.com\nMike,Johnson,mike.johnson@company.com'
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'employee_import_template.csv'
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: 'Template Downloaded',
      description:
        'CSV template has been downloaded. Fill it out and upload to import employees.',
    })
  }

  const handleSwapConfirm = async () => {
    if (!selectedCurrentEmployee || !selectedReplacementEmployee) {
      toast({
        variant: 'destructive',
        title: 'Incomplete Selection',
        description:
          'Please select both the employee to remove and their replacement.',
      })
      return
    }

    setIsProcessing(true)

    try {
      await orderSwapUser({
        order_id: selectedCurrentEmployee.order_id!,
        course_id: Number(course_id),
        old_user_id: selectedCurrentEmployee.user_id,
        first_name: selectedReplacementEmployee.first_name,
        last_name: selectedReplacementEmployee.last_name,
        email: selectedReplacementEmployee.email,
        requesting_user: Number(loginValue?.id),
      }).unwrap()

      await refetchOrdersByCourse()
      showSuccessMessage(
        'Employee Replacement Successful!',
        `${selectedCurrentEmployee.full_name} has been successfully replaced with ${selectedReplacementEmployee.full_name}.`,
        'Both employees will receive email notifications about this change.'
      )
      setSelectedCurrentEmployee(null)
      setSelectedReplacementEmployee(null)
    } catch (error: any) {
      console.error('Swap Error:', error)
      const errorMessage =
        error?.data?.response?.message ||
        'Failed to replace employees. Please try again.'
      toast({
        variant: 'destructive',
        title: 'Replacement Failed',
        description: errorMessage,
      })
    } finally {
      setIsProcessing(false)
    }
  }

  // Loading state
  const isLoadingState =
    isLoading || orderSwapLoading || orderByCourseLoading || isProcessing

  const options = [
    {
      value: 'existing',
      label: 'Assign to Existing Employee',
      description:
        'Select from your existing employees to enroll them in this course.',
      icon: Users,
      color: 'bg-gradient-to-br from-slate-600 to-slate-700',
      buttonColor: 'bg-slate-800 hover:bg-slate-700',
      buttonText: 'Select Existing Employees',
      disabled: availableSeats === 0 || availableEmployees.length === 0,
      tooltipMessage:
        availableSeats === 0
          ? 'Assignment not allowed. All seats for this course have been used. Add more seats to continue with assignment.'
          : availableEmployees.length === 0
            ? 'No available employees to assign. All employees are already enrolled in this course.'
            : undefined,
    },
    {
      value: 'add',
      label: 'Assign to New Employee',
      description: 'Register a new employee and enroll them in this course.',
      icon: UserPlus,
      color: 'bg-gradient-to-br from-green-600 to-green-700',
      buttonColor: 'bg-green-600 hover:bg-green-700',
      buttonText: 'Add New Employee',
      disabled: availableSeats === 0,
      tooltipMessage:
        availableSeats === 0
          ? `You can't assign to an existing employee right now. Either no employees are available or all have already been enrolled.`
          : undefined,
    },
    {
      value: 'swap',
      label: 'Replace Someone',
      description:
        'Remove an enrolled employee and assign their spot to another employee.',
      icon: RefreshCw,
      color: 'bg-gradient-to-br from-orange-600 to-orange-700',
      buttonColor: 'bg-orange-600 hover:bg-orange-700',
      buttonText: 'Replace Participant',
      disabled:
        enrolledEmployees.length === 0 ||
        availableEmployees.length === 0 ||
        allEmployeesStarted,
      tooltipMessage:
        availableEmployees.length === 0
          ? 'No available employees to swap with. All employees are already enrolled in this course.'
          : allEmployeesStarted
            ? 'Swap not allowed. Either no one is assigned yet, or all participants are over 50% through the course.'
            : undefined,
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-2 sm:p-4">
        {/* Loading Overlay */}
        {isLoadingState && (
          <div className="fixed inset-0 z-50 bg-white/90 flex items-center justify-center backdrop-blur-sm">
            <div className="text-center bg-white p-4 sm:p-6 rounded-lg shadow-lg border">
              <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mx-auto mb-3 sm:mb-4" />
              <div className="text-base sm:text-lg font-medium text-gray-700 mb-1 sm:mb-2">
                Processing Request...
              </div>
              <div className="text-xs sm:text-sm text-gray-500">
                Please wait while we update the course enrollment
              </div>
            </div>
          </div>
        )}

        {/* Success Modal */}
        <SuccessModal
          isOpen={showSuccessModal}
          onClose={handleSuccessModalClose}
          title={successMessage.title}
          message={successMessage.message}
          details={successMessage.details}
        />

        {/* Header */}
        <EnhancedHeader
          courseName={
            orderStats.selectedOrder?.course_name ||
            courseOrders[0]?.course_name ||
            'Course Management'
          }
          stats={orderStats}
          showSelection={showSelection}
          activeTab={activeTab}
          setActiveTab={handleTabSelect}
          options={options}
          onBackToSelection={handleBackToSelection}
          availableSeats={availableSeats}
          availableEmployeesCount={availableEmployees.length}
        />

        {/* Main Content */}
        {!showSelection && (
          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <Tabs value={activeTab} onValueChange={() => {}}>
              {/* Existing Employees Tab */}
              <TabsContent value="existing" className="p-2 sm:p-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-1 sm:gap-2">
                      <Users className="h-4 w-4 sm:h-5 sm:w-5 text-slate-600" />
                      Assign to Existing Employee
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1">
                      Select from your existing employees to enroll them in this
                      course.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Search className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                    <Input
                      placeholder="Search employees..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-7 sm:h-8 text-xs sm:text-sm w-full sm:w-64 md:w-80"
                    />
                  </div>
                </div>

                {/* Available Employees Section */}
                <div className="mb-3 sm:mb-4">
                  <div className="flex items-center justify-between mb-1 sm:mb-2">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                      <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
                      Available Employees (
                      {filteredAvailableForAssignment.length})
                    </h4>
                    {filteredAvailableForAssignment.length > 0 && (
                      <div className="text-xs sm:text-sm text-gray-600">
                        Select employees to assign to this course
                      </div>
                    )}
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <div className="max-h-48 sm:max-h-64 overflow-y-auto">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader className="sticky top-0 bg-white">
                            <TableRow className="bg-gray-50 border-b">
                              <TableHead className="w-6 sm:w-8 p-1 sm:p-2">
                                <Checkbox
                                  checked={
                                    filteredAvailableForAssignment.length > 0 &&
                                    selectedEmployees.length ===
                                      filteredAvailableForAssignment.length
                                  }
                                  onCheckedChange={handleSelectAll}
                                  className="border-gray-400 data-[state=checked]:bg-black data-[state=checked]:border-black"
                                />
                              </TableHead>
                              <TableHead className="font-semibold text-gray-900 p-1 sm:p-2 text-xs sm:text-sm">
                                Name
                              </TableHead>
                              <TableHead className="font-semibold text-gray-900 p-1 sm:p-2 text-xs sm:text-sm">
                                Email
                              </TableHead>
                              <TableHead className="font-semibold text-gray-900 p-1 sm:p-2 text-xs sm:text-sm">
                                Progress
                              </TableHead>
                              <TableHead className="font-semibold text-gray-900 p-1 sm:p-2 text-xs sm:text-sm">
                                Status
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredAvailableForAssignment.map((employee) => (
                              <EnhancedEmployeeRow
                                key={employee.user_id}
                                employee={employee}
                                selected={selectedEmployees.includes(
                                  employee.user_id
                                )}
                                onSelect={(checked) =>
                                  handleSelectEmployee(
                                    employee.user_id,
                                    checked
                                  )
                                }
                                isEnrolled={false}
                              />
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>

                    {filteredAvailableForAssignment.length === 0 && (
                      <div className="text-center py-6 sm:py-8">
                        <Users className="h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mx-auto mb-2 sm:mb-3" />
                        <h4 className="font-medium text-gray-900 mb-1 text-sm sm:text-base">
                          {searchTerm
                            ? 'No employees found'
                            : 'No available employees'}
                        </h4>
                        <p className="text-xs sm:text-sm text-gray-500">
                          {searchTerm
                            ? 'Try adjusting your search terms or check spelling'
                            : 'All employees are already enrolled in this course'}
                        </p>
                      </div>
                    )}
                  </div>

                  {selectedEmployees.length > 0 && (
                    <Alert className="mt-2 border-blue-200 bg-blue-50">
                      <Info className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600" />
                      <AlertDescription className="text-blue-800 text-xs sm:text-sm">
                        <strong>
                          {selectedEmployees.length} employee(s) selected
                        </strong>{' '}
                        - Click &quot;Assign Selected Employees&quot; to enroll
                        them in the course
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Already Enrolled Section - Collapsible */}
                <div className="mb-3 sm:mb-4">
                  <Collapsible
                    open={isEnrolledOpen}
                    onOpenChange={setIsEnrolledOpen}
                  >
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        className="w-full justify-between py-2 sm:py-4 h-auto hover:bg-transparent border"
                      >
                        <h4 className="font-semibold text-gray-900 flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                          <UserCheck className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
                          Already Enrolled ({filteredEnrolledEmployees.length})
                        </h4>
                        {isEnrolledOpen ? (
                          <ChevronUp className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                        ) : (
                          <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                        )}
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="mt-2">
                      <div className="border rounded-lg overflow-hidden">
                        <div className="max-h-36 sm:max-h-48 overflow-y-auto">
                          <div className="overflow-x-auto">
                            <Table>
                              <TableHeader className="sticky top-0 bg-white">
                                <TableRow className="bg-green-50 border-b">
                                  <TableHead className="w-6 sm:w-8 p-1 sm:p-2"></TableHead>
                                  <TableHead className="font-semibold text-gray-900 p-1 sm:p-2 text-xs sm:text-sm">
                                    Name
                                  </TableHead>
                                  <TableHead className="font-semibold text-gray-900 p-1 sm:p-2 text-xs sm:text-sm">
                                    Email
                                  </TableHead>
                                  <TableHead className="font-semibold text-gray-900 p-1 sm:p-2 text-xs sm:text-sm">
                                    Progress
                                  </TableHead>
                                  <TableHead className="font-semibold text-gray-900 p-1 sm:p-2 text-xs sm:text-sm">
                                    Status
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {filteredEnrolledEmployees.map((employee) => (
                                  <EnhancedEmployeeRow
                                    key={employee.user_id || employee.id}
                                    employee={{
                                      ...employee,
                                      user_id:
                                        employee.user_id || employee.id || 0,
                                    }}
                                    selected={false}
                                    onSelect={() => {}}
                                    isEnrolled={true}
                                  />
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </div>

                        {filteredEnrolledEmployees.length === 0 && (
                          <div className="text-center py-6 sm:py-8">
                            <UserCheck className="h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mx-auto mb-2 sm:mb-3" />
                            <h4 className="font-medium text-gray-900 mb-1 text-sm sm:text-base">
                              {searchTerm
                                ? 'No enrolled employees found'
                                : 'No employees enrolled yet'}
                            </h4>
                            <p className="text-xs sm:text-sm text-gray-500">
                              {searchTerm
                                ? 'No enrolled employees match your search criteria'
                                : 'Start by assigning employees from the available list above'}
                            </p>
                          </div>
                        )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </div>

                {/* Action Button */}
                <div className="flex justify-end pt-2 border-t">
                  <Button
                    onClick={handleAddSelectedToCourse}
                    disabled={selectedEmployees.length === 0 || isLoadingState}
                    className="bg-black hover:bg-gray-800 text-white h-8 sm:h-9 px-4 sm:px-6 shadow-sm text-xs sm:text-sm"
                  >
                    {isLoadingState ? (
                      <>
                        <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1 sm:mr-2" />
                        Assigning...
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                        Assign Selected Employees ({selectedEmployees.length})
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>

              {/* Add New Tab */}
              <TabsContent value="add" className="p-2 sm:p-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-1 sm:gap-2">
                      <UserPlus className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                      Assign to New Employee
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1">
                      Register a new employee and enroll them in this course.
                    </p>
                  </div>
                </div>

                {/* Manual Entry Form */}
                <div className="border rounded-lg p-2 sm:p-3">
                  <div className="flex items-center gap-1 sm:gap-2 mb-2 sm:mb-3">
                    <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                    <h4 className="font-semibold text-gray-900 text-sm sm:text-base">
                      Employee Details
                    </h4>
                    <Badge variant="outline" className="text-xs">
                      {fields.length} employee{fields.length !== 1 ? 's' : ''}{' '}
                      ready
                    </Badge>
                  </div>

                  <form
                    onSubmit={handleSubmit(handleFormSubmit)}
                    className="space-y-2 sm:space-y-3"
                  >
                    <div className="hidden md:flex gap-2 sm:gap-3 text-xs sm:text-sm font-medium text-gray-700 px-2 py-1 bg-gray-50 rounded">
                      <div className="w-10 sm:w-12">No.</div>
                      <div className="flex-1">First Name *</div>
                      <div className="flex-1">Last Name *</div>
                      <div className="flex-1">Email Address *</div>
                      <div className="w-6 sm:w-8"></div>
                    </div>

                    {fields.map((field, index) => (
                      <div
                        key={field.id}
                        className="flex flex-col md:flex-row gap-1 sm:gap-2 items-center p-1 sm:p-2 border rounded hover:bg-gray-50 transition-colors"
                      >
                        <div className="w-10 sm:w-12 text-xs sm:text-sm font-medium text-gray-600 flex items-center justify-center h-7 sm:h-8 bg-gray-100 rounded">
                          {index + 1}
                        </div>
                        <Input
                          {...register(`employees.${index}.firstName`, {
                            required: true,
                          })}
                          placeholder="Enter first name"
                          className="h-7 sm:h-8 text-xs sm:text-sm flex-1"
                        />
                        <Input
                          {...register(`employees.${index}.lastName`, {
                            required: true,
                          })}
                          placeholder="Enter last name"
                          className="h-7 sm:h-8 text-xs sm:text-sm flex-1"
                        />
                        <Input
                          {...register(`employees.${index}.email`, {
                            required: true,
                            pattern: /^\S+@\S+$/i,
                          })}
                          placeholder="Enter email address"
                          type="email"
                          className="h-7 sm:h-8 text-xs sm:text-sm flex-1"
                        />
                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => remove(index)}
                            className="w-6 sm:w-8 h-7 sm:h-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        )}
                      </div>
                    ))}

                    {/* Form Actions */}
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 pt-2 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const availableSeats =
                            orderStats.totalSeatsBought -
                            orderStats.totalUsersAssigned
                          if (fields.length < availableSeats) {
                            append({ firstName: '', lastName: '', email: '' })
                          } else {
                            toast({
                              variant: 'destructive',
                              title: 'Seat Limit Reached',
                              description: `Only ${availableSeats} seats are available for this course.`,
                            })
                          }
                        }}
                        className="h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm"
                      >
                        <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                        Add Another Employee
                      </Button>

                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="text-xs sm:text-sm text-gray-600">
                          {orderStats.totalSeatsBought -
                            orderStats.totalUsersAssigned}{' '}
                          seats available
                        </div>
                        <Button
                          type="submit"
                          disabled={isLoadingState}
                          className="bg-green-600 hover:bg-green-700 text-white h-7 sm:h-8 px-4 sm:px-6 shadow-sm text-xs sm:text-sm"
                        >
                          {isLoadingState ? (
                            <>
                              <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1 sm:mr-2" />
                              Adding...
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                              Add & Assign Employee(s)
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </form>
                </div>

                {/* Help Message */}
                <Alert className="my-2 sm:my-3 border-green-200 bg-green-50">
                  <Info className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
                  <AlertDescription className="text-green-800 text-xs sm:text-sm">
                    <strong>Tip:</strong> You can upload a CSV file to quickly
                    populate the form with multiple employees, then review and
                    submit all at once.
                  </AlertDescription>
                </Alert>

                {/* CSV Import Section */}
                <div className="mb-3 sm:mb-4 p-2 sm:p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
                    <div className="p-1.5 sm:p-2 bg-blue-100 rounded-lg self-start">
                      <Upload className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-blue-900 mb-0.5 sm:mb-1 text-sm sm:text-lg">
                        Add Bulk Employees
                      </h4>
                      <h4 className="font-semibold text-blue-900 mb-0.5 sm:mb-1 text-xs sm:text-sm">
                        Import from CSV File
                      </h4>
                      <p className="text-xs sm:text-sm text-blue-700 mb-2 sm:mb-3">
                        Upload a CSV file to quickly add multiple employees to
                        the form
                      </p>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
                        <Button
                          variant="outline"
                          onClick={downloadCsvTemplate}
                          className="h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm border-blue-300 text-blue-700 hover:bg-blue-100 bg-transparent w-full sm:w-auto"
                        >
                          <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                          Download Template
                        </Button>
                        <div className="relative w-full sm:w-auto">
                          <Input
                            type="file"
                            accept=".csv"
                            onChange={handleCsvUpload}
                            className="h-7 sm:h-8 text-xs sm:text-sm cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Swap Participants Tab */}
              <TabsContent value="swap" className="p-2 sm:p-3">
                <div className="mb-2 sm:mb-3">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-1 sm:gap-2">
                    <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600" />
                    Replace Someone
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1">
                    Remove an enrolled employee and assign their spot to another
                    employee.
                  </p>
                </div>

                {/* Step Indicators */}
                <div className="flex items-center justify-between bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-2 sm:p-3 mb-3 sm:mb-4 border">
                  <EnhancedStepIndicator
                    step={1}
                    title="Choose who to remove"
                    isActive={currentStep === 1}
                    isCompleted={currentStep > 1}
                  />
                  <div className="flex-1 h-px bg-gray-300 mx-1 sm:mx-3" />
                  <EnhancedStepIndicator
                    step={2}
                    title="Choose replacement"
                    isActive={currentStep === 2}
                    isCompleted={currentStep > 2}
                  />
                  <div className="flex-1 h-px bg-gray-300 mx-1 sm:mx-3" />
                  <EnhancedStepIndicator
                    step={3}
                    title="Confirm change"
                    isActive={currentStep === 3}
                    isCompleted={false}
                  />
                </div>

                {/* Step Content */}
                {currentStep === 1 && (
                  <div className="space-y-2 sm:space-y-3">
                    <div className="p-2 sm:p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start gap-1 sm:gap-2">
                        <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-blue-900 text-xs sm:text-sm">
                            Step 1: Select Employee to Remove
                          </h4>
                          <p className="text-xs sm:text-sm text-blue-700 mt-0.5 sm:mt-1">
                            Choose the enrolled participant you want to remove
                            from this course
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border rounded-lg overflow-hidden">
                      <div className="max-h-48 sm:max-h-64 overflow-y-auto">
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader className="sticky top-0 bg-white">
                              <TableRow className="bg-gray-50">
                                <TableHead className="w-6 sm:w-8 p-1 sm:p-2"></TableHead>
                                <TableHead className="font-semibold p-1 sm:p-2 text-xs sm:text-sm">
                                  Name
                                </TableHead>
                                <TableHead className="font-semibold p-1 sm:p-2 text-xs sm:text-sm">
                                  Email
                                </TableHead>
                                <TableHead className="font-semibold p-1 sm:p-2 text-xs sm:text-sm">
                                  Progress
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {enrolledEmployees.map((employee) => {
                                return (
                                  employee.status === 'not started' && (
                                    <TableRow
                                      key={employee.user_id}
                                      className="hover:bg-gray-50 h-10 sm:h-12"
                                    >
                                      <TableCell className="p-1 sm:p-2">
                                        <Checkbox
                                          checked={
                                            selectedCurrentEmployee?.user_id ===
                                            employee.user_id
                                          }
                                          onCheckedChange={(checked) =>
                                            setSelectedCurrentEmployee(
                                              checked ? employee : null
                                            )
                                          }
                                          className="border-gray-400 data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600"
                                        />
                                      </TableCell>
                                      <TableCell className="p-1 sm:p-2 font-medium text-xs sm:text-sm whitespace-nowrap">
                                        {employee.full_name}
                                      </TableCell>
                                      <TableCell className="p-1 sm:p-2 text-gray-600 text-xs sm:text-sm whitespace-nowrap">
                                        {employee.email}
                                      </TableCell>
                                      <TableCell className="p-1 sm:p-2">
                                        <div className="flex items-center gap-1 sm:gap-2">
                                          <Progress
                                            indicatorColor="bg-primary"
                                            value={employee.completion}
                                            className="w-12 sm:w-16 h-1 sm:h-1.5"
                                          />
                                          <span className="text-xs font-medium w-6 sm:w-8">
                                            {employee.completion}%
                                          </span>
                                        </div>
                                      </TableCell>
                                    </TableRow>
                                  )
                                )
                              })}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    </div>

                    {selectedCurrentEmployee && (
                      <Alert className="border-red-200 bg-red-50">
                        <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4 text-red-600" />
                        <AlertDescription className="text-red-800 text-xs sm:text-sm">
                          <strong>Selected for removal:</strong>{' '}
                          {selectedCurrentEmployee.full_name} (
                          {selectedCurrentEmployee.email})
                          <br />
                          <span className="text-xs">
                            ⚠️ Warning: This employee will lose all progress for
                            this course upon removal.
                          </span>
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                      <div className="p-2 sm:p-3 bg-blue-50 border border-blue-200 rounded-lg flex-1 sm:mr-4">
                        <div className="flex items-start gap-1 sm:gap-2">
                          <UserPlus className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-blue-900 text-xs sm:text-sm">
                              Step 2: Select Replacement
                            </h4>
                            <p className="text-xs sm:text-sm text-blue-700 mt-0.5 sm:mt-1">
                              Choose an available employee to replace the one
                              selected for removal.
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Search className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
                        <Input
                          placeholder="Search available employees..."
                          value={swapSearchTerm}
                          onChange={(e) => setSwapSearchTerm(e.target.value)}
                          className="h-7 sm:h-8 text-xs sm:text-sm w-full sm:w-64 md:w-80"
                        />
                      </div>
                    </div>

                    <div className="border rounded-lg overflow-hidden">
                      <div className="max-h-48 sm:max-h-64 overflow-y-auto">
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader className="sticky top-0 bg-white">
                              <TableRow className="bg-gray-50">
                                <TableHead className="w-6 sm:w-8 p-1 sm:p-2"></TableHead>
                                <TableHead className="font-semibold p-1 sm:p-2 text-xs sm:text-sm">
                                  Name
                                </TableHead>
                                <TableHead className="font-semibold p-1 sm:p-2 text-xs sm:text-sm">
                                  Email
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {filteredAvailableEmployees.map((employee) => (
                                <TableRow
                                  key={employee.user_id}
                                  className="hover:bg-gray-50 h-10 sm:h-12"
                                >
                                  <TableCell className="p-1 sm:p-2">
                                    <Checkbox
                                      checked={
                                        selectedReplacementEmployee?.user_id ===
                                        employee.user_id
                                      }
                                      onCheckedChange={(checked) =>
                                        setSelectedReplacementEmployee(
                                          checked
                                            ? {
                                                ...employee,
                                                order_id: 0,
                                                first_name: employee.first_name,
                                                last_name: employee.last_name,
                                              }
                                            : null
                                        )
                                      }
                                      className="border-gray-400 data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                                    />
                                  </TableCell>
                                  <TableCell className="p-1 sm:p-2 font-medium text-xs sm:text-sm whitespace-nowrap">
                                    {employee.full_name}
                                  </TableCell>
                                  <TableCell className="p-1 sm:p-2 text-gray-600 text-xs sm:text-sm whitespace-nowrap">
                                    {employee.email}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3">
                      {selectedCurrentEmployee && (
                        <Alert className="border-red-200 bg-red-50">
                          <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4 text-red-600" />
                          <AlertDescription className="text-red-800 text-xs sm:text-sm">
                            <strong>Removing:</strong>{' '}
                            {selectedCurrentEmployee.full_name}
                          </AlertDescription>
                        </Alert>
                      )}
                      {selectedReplacementEmployee && (
                        <Alert className="border-green-200 bg-green-50">
                          <UserPlus className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
                          <AlertDescription className="text-green-800 text-xs sm:text-sm">
                            <strong>Adding:</strong>{' '}
                            {selectedReplacementEmployee.full_name}
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </div>
                )}

                {currentStep === 3 &&
                  selectedCurrentEmployee &&
                  selectedReplacementEmployee && (
                    <div className="space-y-3 sm:space-y-4">
                      <div className="p-2 sm:p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-start gap-1 sm:gap-2">
                          <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 mt-0.5" />
                          <div>
                            <h4 className="font-semibold text-blue-900 text-xs sm:text-sm">
                              Step 3: Confirm Replacement
                            </h4>
                            <p className="text-xs sm:text-sm text-blue-700 mt-0.5 sm:mt-1">
                              Review the changes below and confirm to proceed
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
                          <div className="text-center">
                            <div className="bg-red-100 text-red-800 px-2 sm:px-3 py-1 rounded font-medium mb-1 sm:mb-2 text-xs sm:text-sm">
                              Remove
                            </div>
                            <p className="font-semibold text-gray-900 text-xs sm:text-sm">
                              {selectedCurrentEmployee.full_name}
                            </p>
                            <p className="text-xs text-gray-600">
                              {selectedCurrentEmployee.email}
                            </p>
                            <p className="text-xs text-gray-500">
                              Progress: {selectedCurrentEmployee.completion}%
                            </p>
                          </div>
                          <ArrowLeftRight className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 mx-3 sm:mx-6" />
                          <div className="text-center">
                            <div className="bg-green-100 text-green-800 px-2 sm:px-3 py-1 rounded font-medium mb-1 sm:mb-2 text-xs sm:text-sm">
                              Add
                            </div>
                            <p className="font-semibold text-gray-900 text-xs sm:text-sm">
                              {selectedReplacementEmployee.full_name}
                            </p>
                            <p className="text-xs text-gray-600">
                              {selectedReplacementEmployee.email}
                            </p>
                            <p className="text-xs text-gray-500">
                              New participant
                            </p>
                          </div>
                        </div>
                      </div>

                      <Alert className="border-yellow-200 bg-yellow-50">
                        <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 text-yellow-600" />
                        <AlertDescription className="text-yellow-800 text-xs sm:text-sm">
                          <strong>Important:</strong> This action cannot be
                          undone. The removed participant will lose all course
                          progress and access. Both employees will receive email
                          notifications about this change.
                        </AlertDescription>
                      </Alert>
                    </div>
                  )}

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between pt-3 sm:pt-4 border-t mt-3 sm:mt-4">
                  <div>
                    {currentStep > 1 && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          if (currentStep === 2) {
                            setCurrentStep(1)
                            setSelectedReplacementEmployee(null)
                          } else if (currentStep === 3) {
                            setCurrentStep(2)
                          }
                        }}
                        className="flex items-center gap-1 sm:gap-2 h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm text-nowrap"
                      >
                        <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4 " />
                        Previous Step
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center gap-1 sm:gap-2">
                    {currentStep === 3 && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          setCurrentStep(1)
                          setSelectedCurrentEmployee(null)
                          setSelectedReplacementEmployee(null)
                          setSwapSearchTerm('')
                        }}
                        className="text-nowrap h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm border-red-300 text-red-600 hover:bg-red-50"
                      >
                        Cancel Process
                      </Button>
                    )}

                    {currentStep === 1 && (
                      <Button
                        onClick={() =>
                          selectedCurrentEmployee && setCurrentStep(2)
                        }
                        disabled={!selectedCurrentEmployee}
                        className="text-nowrap bg-orange-600 hover:bg-orange-700 text-white h-7 sm:h-8 px-3 sm:px-4 text-xs sm:text-sm flex items-center gap-1 shadow-sm"
                      >
                        Continue to Replacement
                        <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    )}

                    {currentStep === 2 && (
                      <Button
                        onClick={() =>
                          selectedReplacementEmployee && setCurrentStep(3)
                        }
                        disabled={!selectedReplacementEmployee}
                        className="bg-orange-600 hover:bg-orange-700 text-white h-7 sm:h-8 px-3 sm:px-4 text-xs sm:text-sm flex items-center gap-1 shadow-sm"
                      >
                        Review Changes
                        <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    )}

                    {currentStep === 3 && (
                      <Button
                        onClick={handleSwapConfirm}
                        disabled={isLoadingState}
                        className="bg-orange-600 hover:bg-orange-700 text-white h-7 sm:h-8 px-3 sm:px-4 text-xs sm:text-sm flex items-center gap-1 shadow-sm text-nowrap"
                      >
                        {isLoadingState ? (
                          <>
                            <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3 sm:h-4 sm:w-4" />
                            Confirm and Replace
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  )
}
