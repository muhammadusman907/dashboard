import { useEffect, useMemo, useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'

import { Button } from '../../../ui/button'
import { displayDateNew, secondsToHMS } from '../../../utils/helper'
import {
  useCoursesQuery,
  useLazyCoursesQuery,
} from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import { Input } from '../../../ui/input'
import { RootState } from '../../../../app/store'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Progress } from '../../../ui/progress'
import { exportToExcel } from '../../../utils/xlsx'
import { CircleCheckBig, CirclePlay, ShoppingCart, X } from 'lucide-react'
import { Badge } from '../../../ui/Badge'
import { encryptData } from '../../../../app/auth.helper'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import { DynamicDataTable } from '../../../ui/table/table'
import { Pagination } from '../../../ui/table/pagination'
import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
import Loader from '../../../Loader/Loader'
import REVIEW_COURSE from '../../../../assets/icon/View Course details.svg'
import {
  Calendar,
  Clock,
  Award,
  BookOpen,
  Eye,
  ChevronRight,
} from 'lucide-react'
import jsPDF from 'jspdf'
import { PiCertificateDuotone } from 'react-icons/pi'
// import HAZLOGO from '../assets/haz_logo.webp'
import HAZLOGO from '../../../../assets/haz_logo.webp'
import 'jspdf-autotable'
import StatusCardSkeleton from '../../../ui/loader/count-loader'
import { useOrderViewQuery } from '../../../../app/services/orders'
import { trackPurchase } from '../../../utils/gtag'
const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL
export type Resources = {
  id: number
  name: string
  title: string
  completion: number
  enroll_time: string
  time_spend: string
  status: string
  certificate_url: string
  is_completed: boolean
  start_time: Date
  course_duration: string
  completion_date: string
  hours?: string
  course_id?: number
  user_course_id?: number
  certificate_expire_on: Date
  user_course_is_active?: boolean
}
interface FiltersState {
  first: number
  rows: number
  search?: string | null
  page: number
  start: number
  status_type?: string | null
}

const initialFilters: FiltersState = {
  first: 0,
  rows: 10,
  page: 0,
  start: 0,
  search: '',
}
export default function CourseDataListing(props: any) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialStatusType = searchParams.get('status_type')
  const [showExport, setShowExport] = useState(false)

  const [searchQuery, setSearchQuery] = useState<any>(null)
  const [filters, setFilters] = useState<any>({
    ...initialFilters,
    status_type: initialStatusType,
  })
  // const [data, setData] = useState<any>(null);
  const encodedOrderId = searchParams.get('order_id')
  const order_id = encodedOrderId ? atob(encodedOrderId) : ''
  const { currentData: orderData }: any = useOrderViewQuery(`${order_id}`, {
    skip: !order_id,
    refetchOnMountOrArgChange: true,
  })

  useEffect(() => {
    if (order_id && orderData !== undefined) {
      trackPurchase(orderData?.response?.orders)
      console.log('event triggered')
    }
  }, [order_id !== '', orderData?.response?.orders])

  const { isFetching, isError, currentData }: any = useCoursesQuery(
    new URLSearchParams({
      ...filters,
      user_id: loginValue?.id?.toString(),
    }).toString(),
    {
      refetchOnMountOrArgChange: true,
    }
  )
  // const [fetchCompletedCourses , {isFetching as courseFetching} ] = useLazyCoursesQuery()
  const [fetchCompletedCourses, { isFetching: courseFetching }] =
    useLazyCoursesQuery()

  const customerData = useMemo(
    () =>
      Array.isArray(currentData?.response?.data)
        ? currentData?.response?.data
        : [],
    [currentData]
  )
  const {
    VITE_PLAYER_URL,
    VITE_PLAYER_SECRET,
    VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER,
    VITE_AWS_CERTIFICATE_BASE_URL,
  } = import.meta.env
  // import { displayDateNew } from './../../../utils/helper';

  const sessionData = {
    course_id: {
      course_id: props?.header?.course_id,
    },
    data: {
      user_id: props?.loginValue?.user_id,
      username: props?.loginValue?.user_name,
      userId: props?.loginValue?.access_token,
      jwttoken: props?.loginValue?.access_token,
      jwToken: props?.loginValue?.access_token,
      token: props?.loginValue?.access_token,
      jwt_token: props?.loginValue?.access_token,
      userType: props?.userProfileData?.response?.main?.userType,
      firstname: props?.userProfileData?.response?.main?.userType,
    },
  }

  const encryptedString = encryptData(sessionData, VITE_PLAYER_SECRET)
  const customerCount = useMemo(
    () =>
      Array.isArray(currentData?.response?.count)
        ? +currentData?.response?.count[0]?.course_count
        : 0,
    [currentData]
  )

  const statusCount = useMemo(() => {
    const counts = currentData?.response?.courseStatusCounts?.[0] || {
      in_progress_count: 0,
      completed_count: 0,
      expired_count: 0,
      pending_count: 0,
    }

    const totalCourses =
      Number(counts.in_progress_count) +
      Number(counts.completed_count) +
      Number(counts.expired_count) +
      Number(counts.pending_count)

    const compliancePercentage =
      totalCourses > 0 ? (counts.completed_count / totalCourses) * 100 : 0

    return {
      ...counts,
      compliancePercentage: compliancePercentage.toFixed(2), // Keeping 2 decimal places
    }
  }, [currentData?.response?.courseStatusCounts])

  const columns: ColumnDef<Resources>[] = [
    {
      accessorKey: 'name',
      header: 'Training',
      cell: ({ row }) => {
        const data = row.original
        const isComplete = false

        const linkTo = isComplete
          ? VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER === 'true'
            ? `${VITE_PLAYER_URL}lms/data-ehs?data=${encryptedString}`
            : `${VITE_PLAYER_URL}lms/player/${data.course_id}`
          : `${
              loginValue?.role?.toLowerCase() === 'admin' ||
              loginValue?.role?.toLowerCase() === 'customer'
                ? '/admin'
                : ''
            }/online-training/${data?.course_id}?uc=${data.user_course_id}`

        return !row.original.user_course_is_active ? (
          <span className="text-gray-400 cursor-not-allowed">{data.name}</span>
        ) : (
          <Link
            to={linkTo}
            aria-disabled={true}
            className="w-full h-full text-left text-blue-600 flex items-center"
          >
            {data.name}
          </Link>
        )
      },
    },
    {
      accessorKey: 'enroll_time',
      header: 'Enrollment Date',
      cell: ({ row }) => displayDateNew(row.original.enroll_time),
    },
    {
      accessorKey: 'hours',
      enableSorting: true,
      header: 'Course Duration',
      cell: ({ row }) => `${row.original.hours} Hr(s)`,
    },
    {
      accessorKey: 'timer',
      header: 'Time Spent',
      cell: ({ row }) => (
        <div className=" text-nowrap">
          {secondsToHMS(+row.original.time_spend)}
        </div>
      ),
    },
    {
      accessorKey: 'end_time',
      header: 'Completion Date',
      cell: ({ row }) => displayDateNew(row.original.completion_date),
    },
    {
      accessorKey: 'completion',
      enableSorting: false,
      header: 'Progress',
      cell: ({ row }) => {
        const completion = row.original.completion

        return (
          <div className="flex items-center gap-2 flex-col">
            {!row.original.user_course_is_active ? (
              <Badge className="bg-red-500 hover:bg-red-500">Expired</Badge>
            ) : row.original.status === 'complete' ? (
              <Badge className="bg-green-500 hover:bg-green-500">
                Completed
              </Badge>
            ) : row?.original?.status === 'not started' ? (
              <Badge className="bg-blue-500 hover:bg-blue-500">Pending</Badge>
            ) : row.original.status === 'progress' ||
              row?.original?.status === 'exam pending' ? (
              <>
                {`${completion}%`}
                <Progress indicatorColor="bg-primary" value={completion} />
              </>
            ) : (
              'N/A'
            )}
          </div>
        )
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          {!row.original.user_course_is_active ? null : row.original.status ===
            'complete' ? (
            <>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      asChild
                      className="bg-transparent text-sm underline text-nowrap"
                    >
                      <Link
                        to={
                          VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER === 'true'
                            ? `${VITE_PLAYER_URL}lms/data-ehs?data=${encryptedString}`
                            : `${VITE_PLAYER_URL}lms/player/${row?.original?.course_id}`
                        }
                      >
                        <img src={REVIEW_COURSE} alt="" className="h-4 w-4" />
                      </Link>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Review Course</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="sm"
                      asChild
                      className="bg-transparent text-sm underline text-black-700 text-nowrap p-0"
                    >
                      <Link
                        to={`${VITE_AWS_CERTIFICATE_BASE_URL}${row?.original?.certificate_url}`}
                        target="_blank"
                      >
                        <PiCertificateDuotone className="h-4 w-4" />
                      </Link>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>View Certificate</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="sm"
                    asChild
                    className="bg-transparent text-sm underline text-slate-700 text-nowrap flex justify-center p-0"
                  >
                    <Link
                      to={`${
                        loginValue?.role?.toLowerCase() === 'admin' ||
                        loginValue?.role?.toLowerCase() === 'customer'
                          ? '/admin'
                          : ''
                      }/online-training/${row?.original?.course_id}?uc=${row?.original?.user_course_id}`}
                    >
                      <CirclePlay className="w-4 h-4" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Start Course</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      ),
    },
  ]

  function handlePagination(page: number) {
    if (page < 0) return
    setFilters((prev: FiltersState) => ({ ...prev, first: page }))
  }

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
    const formatData: (number | string)[][] = customerData.map(
      (item: Resources) => [
        item?.name,
        displayDateNew(item?.enroll_time),
        `${item?.hours} Hr(s)`,
        secondsToHMS(item.time_spend),
        displayDateNew(item?.completion_date),
        item?.status === 'pending'
          ? 'pending'
          : item?.status === 'completed'
            ? 'completed'
            : item?.completion + '%',
        item?.certificate_url
          ? `${VITE_AWS_CERTIFICATE_BASE_URL}${item?.certificate_url}`
          : 'N/A',
      ]
    )

    exportToExcel(
      [
        'Course Name',
        'Enrollment Date',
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
  const handleDownloadPDF = async () => {
    const { data: completedData }: any = await fetchCompletedCourses({
      user_id: loginValue?.id,
      status_type: 'completed',
      rows: 1000, // Adjust based on expected maximum
      first: 0,
    })
    const completedCourses = Array.isArray(completedData)
      ? completedData
      : completedData?.response?.data || []
    console.log({ completedCourses })
    const pdf = new jsPDF('p', 'pt', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    // const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 40

    // Logo
    pdf.addImage(HAZLOGO, 'PNG', 40, 40, 150, 24)

    // Header
    pdf.setFontSize(9)
    pdf.setTextColor(80)
    pdf.text(
      '11901 Santa Monica Blvd. Suite # 414',
      pageWidth - margin,
      margin,
      { align: 'right' }
    )
    pdf.text('Los Angeles, CA 90025', pageWidth - margin, margin + 15, {
      align: 'right',
    })
    pdf.text('Toll Free: 1-866-429-6742', pageWidth - margin, margin + 30, {
      align: 'right',
    })
    pdf.text('www.HAZWOPER-OSHA.com', pageWidth - margin, margin + 45, {
      align: 'right',
    })

    // Title
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(13)
    pdf.setTextColor(0)
    pdf.text('Trainee Transcript', pageWidth / 2, margin + 75, {
      align: 'center',
    })

    // Table Headers (Trainee column removed)
    const headers = [
      [
        'Order ID',
        'Course ID',
        'Trainee Name',
        'Course Name',
        'Status',
        'Progress',
        'Grade',
        'Enroll Date',
        'Expiry Date',
        'CEUs',
        'Certificate',
      ],
    ]

    // Table Body
    const body = completedCourses.map((c: any) => {
      const expiryDate = c.end_time
        ? new Date(
            new Date(c.end_time).setFullYear(
              new Date(c.end_time).getFullYear() + 1
            )
          )
        : null

      return [
        c.order_id,
        c.course_id,
        loginValue?.full_name,
        c.name,
        'complete',
        '100%',
        'pass',
        displayDateNew(c.enroll_time),
        expiryDate ? displayDateNew(expiryDate) : 'N/A',
        c.course_ceu || '0.00',
        // 'View Certificate' // placeholder for the link
      ]
    })
    // Issue date
    pdf.autoTable({
      head: headers,
      body,
      startY: margin + 90,
      margin: { left: margin, right: margin },
      styles: {
        fontSize: 7,
        cellPadding: 2,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [33, 150, 243],
        textColor: 255,
        fontStyle: 'bold',
      },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      columnStyles: {
        10: { cellWidth: 55 },
      },
      didDrawCell: (data: any) => {
        if (data.column.index === 10 && data.cell.section === 'body') {
          const rowIndex = data.row.index
          const certUrl = completedCourses[rowIndex]?.certificate_url

          if (certUrl) {
            const linkText = 'View Certificate'
            const x = data.cell.x + 2
            const y = data.cell.y + 10

            data.cell.text = []

            pdf.setTextColor('#0000EE')
            pdf.textWithLink(linkText, x, y, {
              url: `${VITE_AWS_CERTIFICATE_BASE_URL}${certUrl}`,
            })

            const textWidth = pdf.getTextWidth(linkText)
            pdf.setDrawColor('#0000EE')
            pdf.setLineWidth(0.3)
            pdf.line(x, y + 1, x + textWidth, y + 1)

            pdf.setTextColor(0)
          }
        }
      },
    })

    pdf.setFontSize(8)
    pdf.text(
      `Issued on: ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}`,
      margin,
      (pdf as any).autoTable.previous.finalY + 20
    )
    // After autoTable
    const finalY = (pdf as any).autoTable.previous.finalY

    // Issue Date
    pdf.setFontSize(8)
    pdf.text(
      `Issued on: ${new Date().toLocaleDateString('en-US', {
        dateStyle: 'long',
      })}`,
      margin,
      finalY + 20
    )

    // Footer disclaimer (moved from didDrawPage)
    pdf.setFontSize(7)
    pdf.setTextColor(100)
    pdf.text(
      'This is a computer-generated report and does not require a signature or stamp.',
      margin,
      finalY + 40
    )

    pdf.text(`Page 1`, pageWidth - margin, finalY + 40, {
      align: 'right',
    })

    pdf.save('trainee-transcript.pdf')
  }

  const handleCountFilter = (status: string) => {
    status === '' ? setShowExport(false) : setShowExport(true)
    setFilters((prevFilters: any) => {
      return { ...prevFilters, status_type: status, first: 0 }
    })
  }

  return (
    <div className="w-full bg-white rounded-md px-2 border-2 py-3  ">
      <div className="flex w-full justify-between items-center flex-wrap">
        <div className="md:w-[30%]  flex flex-col justify-center mt-7 my-2 p-1 xs:w-[100%] relative">
          <h2 className="font md:text-base flex items-center gap-2 text-nowrap">
            <CircleCheckBig className="w-4 h-4 text-green-600" />
            My Compliance
          </h2>
          <Progress
            indicatorColor="bg-primary"
            value={statusCount.compliancePercentage}
            className="h-3 rounded-lg"
          />
          {/* Optional: Status text below */}
          <p className="text-sm text-gray-600 mt-6">
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-semibold text-gray-700 drop-shadow-sm">
                {Math.round(statusCount.compliancePercentage || 0)}%
              </span>
            </div>
          </p>
        </div>
        <div className="flex gap-2 flex-grow  md:w-auto h-16 w-48  justify-end py-1">
          {isFetching ? (
            <StatusCardSkeleton count={3} />
          ) : (
            <>
              <button
                className="bg-blue-500 text-white rounded-md p-0 flex flex-col items-center justify-center  h-14 w-32"
                onClick={() => handleCountFilter('pending')}
              >
                <div className="text-2xl font-bold">
                  {statusCount.pending_count}
                </div>
                <div className="text-xs">Pending</div>
              </button>
              <button
                className="bg-yellow-500 text-white rounded-md p-0 flex flex-col items-center justify-center  h-14 w-32"
                onClick={() => handleCountFilter('in-progress')}
              >
                <div className="text-2xl font-bold">
                  {statusCount?.in_progress_count}
                </div>
                <div className="text-xs">In-Progress</div>
              </button>

              <button
                className="bg-emerald-500 text-white rounded-md p-0 flex flex-col items-center justify-center  h-14 w-32"
                onClick={() => handleCountFilter('completed')}
              >
                <div className="text-2xl font-bold">
                  {statusCount.completed_count}
                </div>
                <div className="text-xs">Completed</div>
              </button>

              <button
                className="bg-red-500 text-white rounded-md p-0 flex flex-col items-center justify-center  h-14 w-32"
                onClick={() => handleCountFilter('expired')}
              >
                <div className="text-2xl font-bold">
                  {statusCount.expired_count}
                </div>
                <div className="text-xs">Expired</div>
              </button>
            </>
          )}
        </div>
      </div>
      <hr />
      <div className="flex items-center justify-end gap-2 mt-3 mb-4">
        {/* <Button
          variant="outline"
          className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600"
          onClick={handleDownload}
        >
          <i className="fa-solid fa-file-export md:mr-2"></i>
          <span className="hidden md:block">Export</span>
        </Button> */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <Button
                  variant="outline"
                  className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600"
                  onClick={handleDownload}
                  disabled={customerData.length === 0}
                >
                  <i className="fa-solid fa-file-export mr-2"></i>Export
                </Button>
              </span>
            </TooltipTrigger>
            {customerData.length === 0 && (
              <TooltipContent>
                Assign at least one course to enable export
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
        <div className="flex items-center space-x-4">
          {/* Step 1: Filter Button */}

          <>
            {statusCount.completed_count > 0 && (
              <button
                className="bg-emerald-500 text-white rounded-md px-4 py-2 text-sm font-medium hover:bg-emerald-600 transition text-nowrap"
                onClick={() => {
                  // handleCountFilter('completed')
                  handleDownloadPDF()
                }}
              >
                Generate Transcript
              </button>
            )}
          </>
          {showExport && (
            <span
              className=" cursor-pointer bg-gray-200 border rounded-full h-7 w-7 flex items-center justify-center"
              onClick={() => {
                handleCountFilter('')
              }}
            >
              <X className="h-5 w-5" />
            </span>
          )}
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
          />{' '}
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
      {!isFetching && !filters.status_type && customerData.length === 0 ? (
        <div className=" text-center">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <ShoppingCart className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No courses purchased yet
          </h3>
          <p className="text-gray-500 mb-6 w-50 mx-auto">
            To get started, click the button below to browse our OSHA-compliant
            training catalog. Courses will appear here once added to your
            account.
          </p>
          <a
            href={`${VITE_HAZWOPER_URL}online-courses`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Purchase Course</span>
          </a>
        </div>
      ) : (
        // <div><a href="" target='_blank'>click here to parchase course</a></div>
        // }
        <DynamicDataTable
          data={customerData}
          columns={columns}
          loading={isFetching ? isFetching : courseFetching}
          error={isError}
          filters={filters}
          isCard={true}
          onFiltersChange={setFilters}
        />
      )}
      <div className="w-full m-auto xs:block md:hidden">
        <ScrollArea className="w-full">
          <ScrollBar orientation="horizontal"></ScrollBar>

          {isFetching ? (
            <Loader loader={isFetching} />
          ) : (
            <>
              {!isError ? (
                <div className="space-y-4 bg-slate-100">
                  {customerData.length ? (
                    customerData.map((course: Resources) => {
                      // Status helpers
                      const getStatusInfo = (
                        status: string,
                        expiry?: boolean
                      ) => {
                        if (!expiry) {
                          return {
                            label: 'Expire',
                            color: 'bg-red-500',
                            textColor: 'text-red-50',
                            icon: <Clock className="h-3.5 w-3.5" />,
                          }
                        }
                        if (status === 'complete') {
                          return {
                            label: 'Complete',
                            color: 'bg-emerald-500',
                            textColor: 'text-emerald-50',
                            icon: <Award className="h-3.5 w-3.5" />,
                          }
                        }
                        if (status === 'not started') {
                          return {
                            label: 'Pending',
                            color: 'bg-blue-500',
                            textColor: 'text-blue-50',
                            icon: <BookOpen className="h-3.5 w-3.5" />,
                          }
                        }

                        return {
                          label: 'In-progress',
                          color: 'bg-amber-500',
                          textColor: 'text-amber-50',
                          icon: <ChevronRight className="h-3.5 w-3.5" />,
                        }
                      }

                      // Get status styling
                      const statusInfo = getStatusInfo(
                        course.status,
                        course.user_course_is_active
                      )

                      // Progress bar styling
                      const getProgressStyle = () => {
                        let width = `${course.completion}%`
                        let color = statusInfo.color

                        // For "not started" courses, show a thin line
                        if (!course.user_course_is_active) {
                          width = '100%'
                          color = 'bg-red-500'
                        } else if (course.status === 'not started') {
                          width = '100%'
                          color = 'bg-blue-200'
                        }

                        return { width, color }
                      }

                      const progressStyle = getProgressStyle()

                      // Determine action button
                      const renderActionButton = () => {
                        if (course.status !== 'complete') {
                          return (
                            <Button
                              size="sm"
                              variant="outline"
                              className="group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300 gap-1.5 text-sm font-medium flex"
                              disabled={
                                !course.user_course_is_active ? true : false
                              }
                            >
                              <Link
                                to={`${loginValue?.role?.toLowerCase() === 'admin' ? '/admin' : ''}/online-training/${course?.course_id}?uc=${course?.user_course_id}`}
                                className="flex items-center"
                              >
                                <BookOpen className="h-4 w-4 mr-1" />
                                {course.status === 'not started'
                                  ? 'Start'
                                  : 'Resume'}
                              </Link>
                            </Button>
                          )
                        } else {
                          return (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="group-hover:bg-primary/10 transition-colors duration-300 h-9 w-9 p-0"
                              >
                                <Link
                                  to={`${VITE_AWS_CERTIFICATE_BASE_URL}${course.certificate_url}`}
                                  target="_blank"
                                >
                                  <Award className="h-4 w-4" />
                                  <span className="sr-only">
                                    View Certificate
                                  </span>
                                </Link>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="group-hover:bg-primary/10 transition-colors duration-300 h-9 w-9 p-0"
                              >
                                <Link
                                  to={
                                    VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER ===
                                    'true'
                                      ? `${VITE_PLAYER_URL}lms/data-ehs?data=${encryptedString}`
                                      : `${VITE_PLAYER_URL}lms/player/${course.course_id}`
                                  }
                                >
                                  <Eye className="h-4 w-4" />
                                  <span className="sr-only">View Course</span>
                                </Link>
                              </Button>
                            </div>
                          )
                        }
                      }
                      const isComplete = false
                      const linkTo = isComplete
                        ? VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER === 'true'
                          ? `${VITE_PLAYER_URL}lms/data-ehs?data=${encryptedString}`
                          : `${VITE_PLAYER_URL}lms/player/${course.course_id}`
                        : `${
                            loginValue?.role?.toLowerCase() === 'admin' ||
                            loginValue?.role?.toLowerCase() === 'customer'
                              ? '/admin'
                              : ''
                          }/online-training/${course?.course_id}?uc=${course.user_course_id}`
                      return (
                        <div
                          key={course.id}
                          className="group relative w-full transition-all duration-300 hover:translate-y-[-2px] pt-2 px-2 "
                        >
                          {/* Card container with glassmorphism effect */}
                          <div className="relative overflow-hidden rounded-xl bg-gradient-to-b from-white to-gray-50/90 p-5 shadow-md backdrop-blur-sm transition-all duration-300 dark:from-gray-900 dark:to-gray-900/80 dark:shadow-gray-900/30 hover:shadow-lg">
                            {/* Status badge - positioned in top right */}
                            <Badge
                              className={`absolute right-4 top-4 flex items-center gap-1 px-2.5 py-1 font-medium
            ${statusInfo.color} ${statusInfo.textColor}`}
                            >
                              {statusInfo.icon}
                              {statusInfo.label}
                            </Badge>

                            {/* Course content */}
                            <div className="flex flex-col h-full">
                              {/* Course title */}
                              <h3
                                className="line-clamp-2 text-sm font-semibold tracking-tight text-gray-900 dark:text-gray-100 mb-2 pr-20"
                                onClick={() => navigate(linkTo)}
                              >
                                {course.name}
                              </h3>

                              {/* Enrollment and completion dates */}
                              <div className="mt-auto grid grid-cols-1 xs:grid-cols-2 gap-3 mb-2">
                                <div className="flex flex-col">
                                  <span className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center">
                                    <Calendar className="h-3 w-3 mr-1 inline" />
                                    Enrollment
                                  </span>
                                  <span className="text-sm font-medium">
                                    {course.enroll_time
                                      ? displayDateNew(course.enroll_time)
                                      : 'N/A'}
                                  </span>
                                </div>

                                <div className="flex flex-col">
                                  <span className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center">
                                    <Calendar className="h-3 w-3 mr-1 inline" />
                                    Completion
                                  </span>
                                  <span className="text-sm font-medium">
                                    {course.completion_date
                                      ? displayDateNew(course.completion_date)
                                      : 'N/A'}
                                  </span>
                                </div>
                              </div>

                              {/* Bottom section with time spent and action buttons */}
                              {/* Course duration */}
                              <div className="mt-auto grid grid-cols-1 xs:grid-cols-2 gap-3 mb-2">
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex items-center">
                                  <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                                  {course.hours} Hours
                                </p>
                                <div className="flex flex-col mt-2">
                                  <div className="flex flex-col">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      Time Spent
                                    </span>
                                    <span className="text-sm font-medium">
                                      {course.time_spend
                                        ? `${secondsToHMS(+course.time_spend)}`
                                        : 'N/A'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              {renderActionButton()}
                            </div>

                            {/* Progress bar at bottom */}
                            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-100 dark:bg-gray-800">
                              <div
                                className={`h-full transition-all duration-500 ease-out ${progressStyle.color}`}
                                style={{ width: progressStyle.width }}
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-center text-gray-500">No data found!</p>
                  )}
                </div>
              ) : (
                <>No data found!</>
              )}
            </>
          )}
        </ScrollArea>
      </div>

      <Pagination
        currentPage={filters.first}
        totalCount={customerCount || 0}
        rowsPerPage={filters.rows}
        onPageChange={handlePagination}
        onRowsChange={(newRows) => {
          const newTotalPages = Math.max(
            1,
            Math.ceil((customerCount ?? 0) / newRows)
          )
          const newPage = Math.min(filters.page, newTotalPages - 1)
          const newStart = Math.max(0, newPage * newRows)

          setFilters((prev: FiltersState) => ({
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
