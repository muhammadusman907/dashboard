import { useState, useEffect, useMemo } from 'react'
import {
  type ColumnDef,
  type SortingState,
  type VisibilityState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'

import { RefreshCw, X } from 'lucide-react'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'

import { Button } from '../../ui/button'

import { customTruncateHandler } from '../../utils/helper'
import { useAppSelector } from '../../../app/hooks'
import type { RootState } from '../../../app/store'
import { useGetHazwoperCertificateTypesQuery } from '../../../app/services/certificates'
import type { IGetHazwoperCertificateTypes } from '../../../app/types'
import { paginationOptions } from '../../common/custom-select'

import { toast } from '../../ui/use-toast'
import moment from 'moment-timezone'
import { Badge } from '../../ui/Badge'

import { DateRange } from 'react-day-picker'
import { DateRangePicker } from '../../common/date-range-picker'
import { exportToExcel } from '../../utils/xlsx'
import { Pagination } from '../../ui/table/pagination'
import { Card } from '../../ui/card'
import { Checkbox } from '../../ui/checkbox'
import { StripePaymentModalMultiCourse } from '../../common/stripe/stripe-payment-modal-multi-course'
import { useNavigate } from 'react-router-dom'

const awsCertificateBaseUrl = import.meta.env.VITE_AWS_CERTIFICATE_BASE_URL

const initialFilters = {
  page: 0,
  start: 0,
  rows: Number(paginationOptions[0].value),
  status_type: '',
}

export const exportTrainingListFileHeaders = [
  'Employee Name',
  'Course',
  'Issue Date',
  'Expiry Date',
  'Status',
]

export function HazwoperCertificateListTable() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [sorting, setSorting] = useState<SortingState>([
    { id: 'end_time', desc: true },
  ])

  const [filters, setFilters] = useState(initialFilters)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    select: false,
  })
  const [rowSelection, setRowSelection] = useState<Record<number, boolean>>({})
  const [activeFilter, setActiveFilter] = useState<string | null>(null)
  const [bulkRenewalMode, setBulkRenewalMode] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)

  // Payment modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [selectedCourses, setSelectedCourses] = useState<
    {
      course_id: number
      course_name: string
      price: number
      quantity: number
      users?: {
        user_name: string
        email: string
        first_name: string
        last_name: string
      }[]
    }[]
  >([])
  const navigate = useNavigate()

  let leader_id = null
  if (window.location.pathname.includes('admin')) {
    leader_id = loginValue.id
  }

  // API
  const { currentData, isFetching, isError, refetch } =
    useGetHazwoperCertificateTypesQuery(
      {
        ...filters,
        ...(leader_id !== null ? { leader_id } : { user_id: loginValue.id }),
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )

  const certificateList = useMemo(() => {
    const certificateData = currentData?.response?.data
    return Array.isArray(certificateData) ? certificateData : []
  }, [currentData?.response])

  const dataCount = useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? +currentData?.response?.counts?.all
      : 0
  }, [currentData?.response])

  const validCount = currentData?.response?.counts?.valid || 0
  const expiringSoonCount = currentData?.response?.counts?.expiring_soon || 0
  const expiredCount = currentData?.response?.counts?.expired || 0

  // Determine status based on dates
  const getCertificateStatus = (expireTime: Date) => {
    const now = moment()
    const expireDate = moment(expireTime)
    const daysUntilExpiry = expireDate.diff(now, 'days')

    if (expireDate < now) {
      return { status: 'Expired', color: 'bg-red-500 hover:bg-red-600' }
    } else if (daysUntilExpiry <= 10) {
      return {
        status: 'Expiring Soon',
        color: 'bg-orange-500 hover:bg-orange-600',
      }
    } else {
      return { status: 'Valid', color: 'bg-emerald-500 hover:bg-emerald-600' }
    }
  }

  const handleFilterClick = (filterType: string) => {
    if (bulkRenewalMode) {
      exitBulkRenewalMode()
    }

    if (activeFilter === filterType) {
      setActiveFilter(null)
      setFilters((prev) => ({ ...prev, status_type: '', page: 0, start: 0 }))
    } else {
      setActiveFilter(filterType)
      setFilters((prev) => ({
        ...prev,
        status_type: filterType,
        page: 0,
        start: 0,
      }))
    }
  }

  // Enter bulk renewal mode
  const enterBulkRenewalMode = () => {
    setActiveFilter('expired')
    setFilters((prev) => ({
      ...prev,
      status_type: 'expired',
      page: 0,
      start: 0,
    }))

    setColumnVisibility((prev) => ({ ...prev, select: true }))
    setBulkRenewalMode(true)
    setRowSelection({})
  }

  // Exit bulk renewal mode
  const exitBulkRenewalMode = () => {
    setBulkRenewalMode(false)
    setColumnVisibility((prev) => ({ ...prev, select: false }))
    setRowSelection({})
    setActiveFilter(null)
    setFilters((prev) => ({
      ...prev,
      status_type: '',
      to: '',
      from: '',
      page: 0,
      start: 0,
    }))
  }

  // Single certificate renewal handler
  const handleRenewCertificate = async (
    courseId?: number,
    coursePrice?: number,
    certificate?: IGetHazwoperCertificateTypes
  ) => {
    if (!courseId || !certificate) return

    const price = coursePrice || 0

    const courseData = {
      course_id: courseId,
      course_name: certificate.course_name,
      price: price,
      quantity: 1,
      users: [
        {
          user_name: '',
          email: certificate.email || '',
          first_name: certificate.first_name,
          last_name: certificate.last_name || '',
        },
      ],
    }

    setSelectedCourses([courseData])
    setPaymentModalOpen(true)
  }

  const columns = useMemo(() => {
    const baseColumns: ColumnDef<IGetHazwoperCertificateTypes>[] = [
      {
        header: 'Employee Name',
        accessorKey: 'full_name',
        cell: ({ row }) => {
          return (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="text-left">
                  <div
                    onClick={() =>
                      navigate(
                        `/admin/employees/edit/${row?.original?.user_id}`
                      )
                    }
                  >
                    {customTruncateHandler(row?.original?.full_name, 40)}
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-normal">{row?.original?.full_name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )
        },
      },
      {
        header: 'Course',
        accessorKey: 'course_name',
        cell: ({ row }) => {
          return (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="text-left">
                  <div
                    onClick={() =>
                      navigate(
                        `/admin/reports/enrolled-users/${row?.original?.course_id}/${row?.original?.user_id}`
                      )
                    }
                  >
                    {customTruncateHandler(row?.original?.course_name, 60)}
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p className="font-normal max-w-52 text-wrap">
                    {row?.original?.course_name}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )
        },
      },
      {
        header: 'Issue Date',
        accessorKey: 'end_time',
        cell: ({ row }) => {
          return moment(row?.original?.end_time).format('MM/DD/YYYY')
        },
      },
      {
        header: 'Expiry Date',
        accessorKey: 'certificate_expire_on',
        cell: ({ row }) => {
          return moment(row?.original?.certificate_expire_on).format(
            'MM/DD/YYYY'
          )
        },
      },
      {
        header: 'Status',
        accessorKey: 'certificate_status',
        cell: ({ row }) => {
          const { status, color } = getCertificateStatus(
            row.original.certificate_expire_on
          )
          return <Badge className={`text-white ${color} `}>{status}</Badge>
        },
      },
      {
        header: 'Actions',
        id: 'actions',
        cell: ({ row }) => {
          const { status } = getCertificateStatus(
            row.original.certificate_expire_on
          )
          return (
            <div className="flex items-center gap-2">
              {status !== 'Valid' && !bulkRenewalMode && (
                <>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      handleRenewCertificate(
                        row.original.course_id,
                        row.original.course_price,
                        row.original
                      )
                    }}
                    className="text-blue-500 hover:text-blue-300 italic underline text-xs font-medium cursor-pointer"
                  >
                    Renew Certificate
                  </a>
                  {/* Separator (only shows if both links exist) */}
                  {row?.original?.certificate_url && (
                    <span className="text-gray-400">|</span>
                  )}
                </>
              )}
              <a
                href={`${awsCertificateBaseUrl + row?.original?.certificate_url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-300 italic underline text-xs font-medium cursor-pointer"
              >
                View Certificate
              </a>
            </div>
          )
        },
      },
    ]

    // Add select column only in bulk renewal mode
    if (bulkRenewalMode) {
      return [
        {
          id: 'select',
          header: ({ table }) => (
            <Checkbox
              checked={table.getIsAllPageRowsSelected()}
              onCheckedChange={(value) =>
                table.toggleAllPageRowsSelected(!!value)
              }
              className="data-[state=checked]:bg-black data-[state=checked]:text-white border-black"
            />
          ),
          cell: ({ row }) => (
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              className="data-[state=checked]:bg-black data-[state=checked]:text-white border-black"
            />
          ),
          enableSorting: false,
        },
        ...baseColumns,
      ]
    }
    return baseColumns
  }, [bulkRenewalMode])

  useReactTable({
    data: certificateList,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      pagination: {
        pageSize: filters.rows,
        pageIndex: 0,
      },
    },
  })

  // Effect to select all rows when data is loaded in bulk renewal mode
  useEffect(() => {
    if (bulkRenewalMode && !isFetching && certificateList.length > 0) {
      // Select all rows that are currently visible in the table
      const newRowSelection: { [key: string]: boolean } = {}

      certificateList.forEach((_, index) => {
        newRowSelection[index] = true
      })

      setRowSelection(newRowSelection)
    }
  }, [bulkRenewalMode, isFetching, certificateList])

  function handlePagination(page: number, start: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, page, start }))
  }

  // Bulk renewal handler
  const handleBulkRenewal = async () => {
    if (!bulkRenewalMode) {
      enterBulkRenewalMode()
      return
    }

    // Get the selected certificates
    const selectedRowIndices = Object.keys(rowSelection)
    const selectedCerts = certificateList.filter((_, index) =>
      selectedRowIndices.includes(index.toString())
    )

    if (selectedCerts.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Please select at least one certificate to renew',
      })
      return
    }

    // Group certificates by course
    const courseMap = new Map()

    selectedCerts.forEach((cert) => {
      const courseId = cert.course_id
      if (!courseMap.has(courseId)) {
        courseMap.set(courseId, {
          course_id: courseId,
          course_name: cert.course_name,
          price: cert.course_price || 0,
          quantity: 0,
          users: [],
        })
      }

      const course = courseMap.get(courseId)
      course.quantity += 1
      course.users.push({
        user_name: cert.full_name,
        email: cert.email || '',
        first_name: cert.first_name,
        last_name: cert.last_name || '',
      })
    })

    // Convert map to array
    const coursesForRenewal = Array.from(courseMap.values())

    // Set selected courses and open payment modal
    setSelectedCourses(coursesForRenewal)
    setPaymentModalOpen(true)
    exitBulkRenewalMode()
  }

  const handleDownload = () => {
    const formatData = certificateList.map(
      (course: IGetHazwoperCertificateTypes) => [
        course.full_name,
        course.course_name,
        moment(course.end_time).format('MM/DD/YYYY'),
        moment(course.certificate_expire_on).format('MM/DD/YYYY'),
        getCertificateStatus(course.certificate_expire_on).status,
      ]
    )

    exportToExcel(exportTrainingListFileHeaders, formatData, 'Certificate List')
  }

  // Get count of selected certificates
  const selectedCount = Object.keys(rowSelection).length

  return (
    <div className="rounded-md bg-white py-3 xs:px-2 md:px-3">
      <div className="flex items-center justify-between gap-4 pt-2 px-2 flex-wrap ">
        {/* Left side - Filter Boxes */}
        <div className="flex gap-2 flex-grow  md:w-auto h-16 w-48">
          {isFetching ? (
            <StatusCardSkeleton count={3} />
          ) : (
            <>
              {' '}
              <div
                className={`px-6 py-3 rounded-md cursor-pointer flex flex-col items-center justify-center h-14 xs:w-[100px] md:w-32 ${activeFilter === 'valid' ? 'ring-2 ring-emerald-600' : ''}`}
                style={{ backgroundColor: '#10b981' }}
                onClick={() => handleFilterClick('valid')}
              >
                <div className="text-2xl font-bold text-white">
                  {validCount}
                </div>
                <p className="text-sm font-medium text-white  text-nowrap">
                  Valid
                </p>
              </div>
              <div
                className={`px-6 py-3 rounded-md cursor-pointer flex flex-col items-center justify-center h-14 xs:w-[100px] md:w-32 ${activeFilter === 'expiring_soon' ? 'ring-2 ring-orange-600' : ''}`}
                style={{ backgroundColor: '#f97316' }}
                onClick={() => handleFilterClick('expiring_soon')}
              >
                <div className="text-2xl font-bold text-white">
                  {expiringSoonCount}
                </div>
                <p className="text-xs text-white  text-nowrap">Expiring Soon</p>
              </div>
              <div
                className={`px-6 py-3 rounded-md cursor-pointer flex flex-col items-center justify-center h-14 xs:w-[100px] md:w-32 ${activeFilter === 'expired' ? 'ring-2 ring-red-600' : ''}`}
                style={{ backgroundColor: '#ef4444' }}
                onClick={() => handleFilterClick('expired')}
              >
                <div className="text-2xl font-bold text-white">
                  {expiredCount}
                </div>
                <p className="text-xs text-white  text-nowrap">Expired</p>
              </div>
            </>
          )}
        </div>

        {/* Right side - Actions */}
        <div
          className={`flex items-center xs:gap-1 md:gap-4 justify-center xs:w-full md:w-auto`}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>
                  <Button
                    variant="outline"
                    className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600"
                    onClick={handleDownload}
                    disabled={certificateList.length === 0}
                  >
                    <i className="fa-solid fa-file-export mr-2"></i>Export
                  </Button>
                </span>
              </TooltipTrigger>
              {certificateList.length === 0 && (
                <TooltipContent>
                  Assign at least one certificate to enable export
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
          <div className="flex items-center gap-2">
            <DateRangePicker
              initialDateRange={dateRange}
              className="text-nowrap"
              dateDisabled={(date) =>
                date > new Date() || date < new Date('1900-01-01')
              }
              onDateRangeChange={(newDateRange) => {
                setDateRange(newDateRange)

                if (newDateRange?.from && newDateRange?.to) {
                  setFilters((prev) => ({
                    ...prev,
                    from: newDateRange?.from?.toISOString(),
                    to: newDateRange?.to?.toISOString(),
                    page: 0,
                    start: 0,
                  }))
                } else {
                  // 🔑 Clear filters when cleared
                  setFilters((prev) => ({
                    ...prev,
                    from: '',
                    to: '',
                    page: 0,
                    start: 0,
                  }))
                }
              }}
            />
          </div>
          {bulkRenewalMode && (
            <div className="flex items-center xs:gap-1 md:gap-2 relative">
              {/* <Button
                className="bg-green-600 hover:bg-green-700 text-white text-nowrap"
                onClick={handleBulkRenewal}
          >
                Renew <span className="hidden ms-1 md:block">Selected</span> (
                {selectedCount})
          </Button> */}
              <Button
                variant="outline"
                size="icon"
                className="md:h-10 md:w-10 xs:h-5 xs:w-5 md:relative "
                onClick={exitBulkRenewalMode}
              >
                <X className="h-4 w-4" />
                <span className="sr-only text-nowrap">Cancel bulk renewal</span>
              </Button>
            </div>
          )}

          <Button
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-nowrap hidden"
            onClick={handleBulkRenewal}
            disabled={bulkRenewalMode}
          >
            Bulk Renewal
          </Button>
        </div>
      </div>

      <div className="bg-white">
        {bulkRenewalMode && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-blue-700 xs:mt-2">
            {/* <p className="text-sm">
              <strong>Bulk Renewal Mode:</strong> Select the certificates you
              want to renew and click &#39;Renew Selected&#39;.
            </p> */}
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm">
                <strong>Bulk Renewal Mode:</strong> Select the certificate(s)
                you want to renew and click
                {/* &#39;Renew Selected&#39;. */}
              </p>

              <Button
                className="bg-green-600 hover:bg-green-700 text-white text-nowrap"
                onClick={handleBulkRenewal}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Renew Selected({selectedCount}){/* Certificate(s)*/}
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:hidden relative">
          {certificateList.map((certificate, index) => (
            <div key={certificate.id} className="relative">
              {bulkRenewalMode && (
                <div className="absolute left-3 top-6 z-10">
                  <Checkbox
                    checked={rowSelection[index] === true}
                    onCheckedChange={() => {
                      const newSelection = { ...rowSelection }
                      if (newSelection[index]) {
                        delete newSelection[index]
                      } else {
                        newSelection[index] = true
                      }
                      setRowSelection(newSelection)
                    }}
                    className="data-[state=checked]:bg-black data-[state=checked]:text-white border-black"
                  />
                </div>
              )}
              <CertificateCard
                {...certificate}
                awsCertificateBaseUrl={awsCertificateBaseUrl}
                handleRenewCertificate={(courseId) =>
                  handleRenewCertificate(
                    Number(courseId),
                    certificate.course_price,
                    certificate
                  )
                }
                customTruncateHandler={customTruncateHandler}
              />
            </div>
          ))}
        </div>
        <div>
          <div className="bg-white w-full pb-1 rounded-md">
            <DynamicDataTable
              data={certificateList}
              columns={columns}
              loading={isFetching}
              error={isError}
              filters={filters}
              isCard={true}
              onRowSelectionChange={setRowSelection}
              rowSelection={rowSelection}
              onFiltersChange={setFilters}
            />
          </div>
        </div>
        {/* Payment Modal */}
        {selectedCourses.length > 0 && (
          <StripePaymentModalMultiCourse
            isOpen={paymentModalOpen}
            onClose={() => setPaymentModalOpen(false)}
            userId={Number(loginValue?.id)}
            refetch={refetch}
            selectedCourses={selectedCourses}
          />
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
    </div>
  )
}
import { Calendar, Award } from 'lucide-react'
import StatusCardSkeleton from '../../ui/loader/count-loader'
import { DynamicDataTable } from '../../ui/table/table'
interface CertificateCardProps extends IGetHazwoperCertificateTypes {
  awsCertificateBaseUrl: string
  handleRenewCertificate: (courseId: string) => void
  customTruncateHandler: (text: string, maxLength: number) => string
}

export default function CertificateCard({
  // id,
  course_id,
  full_name,
  course_name,
  enroll_time,
  certificate_url,
  awsCertificateBaseUrl,
  certificate_expire_on,
  handleRenewCertificate,
  customTruncateHandler,
}: CertificateCardProps) {
  const [, _setIsHovered] = useState(false)
  // Function to determine certificate status and color
  const getCertificateStatus = (expireTime: Date) => {
    const currentDate = new Date()
    const expiryDate = new Date(expireTime)

    // Calculate days until expiry
    const daysUntilExpiry = Math.ceil(
      (expiryDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysUntilExpiry < 0) {
      return {
        status: 'Expired',
        color: 'bg-rose-500',
        textColor: 'text-rose-600',
        bgColor: 'bg-rose-50',
        borderColor: 'border-rose-200',
      }
    } else if (daysUntilExpiry <= 30) {
      return {
        status: 'Expiring Soon',
        color: 'bg-amber-500',
        textColor: 'text-amber-600',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
      }
    } else {
      return {
        status: 'Valid',
        color: 'bg-emerald-500',
        textColor: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
      }
    }
  }

  const { status, color } = getCertificateStatus(certificate_expire_on)

  const openCertificate = () => {
    window.open(`${awsCertificateBaseUrl + certificate_url}`, '_blank')
  }

  return (
    <Card
      className="overflow-hidden border-0 shadow-md bg-white/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg relative"
      onMouseEnter={() => _setIsHovered(true)}
      onMouseLeave={() => _setIsHovered(false)}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${color}`} />

      <div className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3
              className="text-lg font-semibold hover:text-primary transition-colors line-clamp-1 cursor-pointer ms-5"
              onClick={openCertificate}
            >
              {full_name}
            </h3>

            <div className="text-sm text-muted-foreground mt-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="text-left flex items-center gap-2">
                    <Award className="h-4 w-4 text-primary" />
                    <span className="line-clamp-1">
                      {customTruncateHandler(course_name, 40)}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="font-normal max-w-52 text-wrap">
                      {course_name}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>

          <Badge className={`${color} text-white`}>{status}</Badge>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:justify-between gap-2 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Issued:</span>
              <span>{moment(enroll_time).format('MMM D, YYYY')}</span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Valid till:</span>
              <span
                className={
                  status === 'Expired' ? 'text-rose-600 font-medium' : ''
                }
              >
                {moment(certificate_expire_on).format('MMM D, YYYY')}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 pt-0 flex justify-end">
        <div className="flex items-center">
          {status !== 'Valid' && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        handleRenewCertificate(String(course_id))
                      }}
                      className="text-blue-500 hover:text-blue-300 italic underline text-sm font-medium cursor-pointer"
                    >
                      Renew Certificate
                    </a>
                    {/* Separator (only shows if both links exist) */}

                    <span className="text-gray-400 mx-2"> | </span>
                  </>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Renew Certificate</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    openCertificate()
                  }}
                  className="text-blue-500 hover:text-blue-300 italic underline text-sm font-medium cursor-pointer"
                >
                  View Certificate
                </a>
              </TooltipTrigger>
              <TooltipContent>
                <p>Open certificate in new tab</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </Card>
  )
}
