import { useEffect, useMemo, useState } from 'react'

import {
  DoubleArrowLeftIcon,
  DoubleArrowRightIcon,
} from '@radix-ui/react-icons'
import { ChevronLeftIcon, ChevronRightIcon } from '@radix-ui/react-icons'

import { Button } from '../../../ui/button'
import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
import { formatDateTime, secondsToHMS } from '../../../utils/helper'
import { useCoursesQuery } from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import { Input } from '../../../ui/input'
import { RootState } from '../../../../app/store'
import { Link } from 'react-router-dom'
import { ScormModal } from '../../../common/modals/scorm_modal'
import { encryptData } from '../../../../app/auth.helper'
import { useGetUserQuery } from '../../../../app/services/api'
import PaginationSelect from '../../../common/pagination/pagination-select'
import { toast } from '../../../ui/use-toast'
import Loader from '../../../Loader/Loader'
const {
  VITE_PLAYER_URL,
  VITE_PLAYER_SECRET,
  VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER,
  VITE_AWS_CERTIFICATE_BASE_URL,
} = import.meta.env

export type Resources = {
  id: number
  name: string
  title: string
  completion: number
  enroll_time: string
  time_spend: string
  status: string
  certificate_url: string
  wallet_address: string
  profile_pic: string
  Role: any
  user_course_id: number
  is_completed: boolean
  is_custom: boolean
  start_time: Date
}

const initialFilters: any = {
  first: 0,
  rows: 10,
}
type customerDataTableType = {
  type?: string
  disable?: boolean
}
type ModalType = {
  title: string | null
  data: any
  isModal: boolean
  type: 'enable' | 'disable'
}
export default function CourseDataListing(props: customerDataTableType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const { currentData: userProfileData }: any = useGetUserQuery(
    loginValue?.id,
    { refetchOnMountOrArgChange: true }
  )
  console.log({ loginValue, userProfileData })
  // use toast

  const [filters, setFilters] = useState<any>(initialFilters)
  const [searchQuery, setSearchQuery] = useState<any>(null)
  const [scormModal, setScormModal] = useState<ModalType>({
    title: null,
    data: null,
    isModal: false,
    type: 'enable',
  })
  console.log({ filters, search: searchQuery })
  // APi
  const {
    isLoading: loadingQuery,
    currentData,
    refetch,
  }: any = useCoursesQuery(
    new URLSearchParams({
      ...filters,
      user_id: loginValue?.id?.toString(),
      created_by:
        loginValue?.role !== 'Student'
          ? loginValue?.id?.toString()
          : loginValue?.created_by?.toString(),
    }).toString(),
    {
      refetchOnMountOrArgChange: true,
    }
  )
  const customerData = useMemo(() => {
    return Array.isArray(currentData?.response?.data)
      ? currentData?.response?.data
      : []
  }, [currentData?.response])

  const customerCount = useMemo(() => {
    return Array.isArray(currentData?.response?.count)
      ? +currentData?.response?.count[0]?.course_count
      : 0
  }, [currentData?.response])
  console.log({ customerData })
  // handle modal
  // const handleEnbled = (data: any) => {
  //   setSelectedItem({ id: data?.id, name: data?.name, code: data?.code });
  //   openChangeHandler();
  // };
  // columns

  function handlePagination(page: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, first: page }))
  }

  function handleRowsPagination(e: string) {
    setFilters((prevFilters: any) => ({
      ...prevFilters,
      rows: Number(e),
      first: 0,
    }))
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

  return (
    <div className="w-full  bg-white rounded-md px-2 h-[90vh]">
      <div className="flex items-center justify-between mt-3">
        <div className=" text-4xl font-semibold capitalize">
          {/* {props?.type ?? "Customers"} */}
        </div>
        <div className="  font-semibold capitalize border rounded-md p-0.5 border-secondary">
          <div className="flex">
            <Input
              type={'text'}
              value={searchQuery}
              placeholder="Search"
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch('submit')}
              className="border-none rounded-none"
              disabled={filters?.search ? true : false}
            />
            <Button
              disabled={filters?.search ? true : false}
              onClick={() => handleSearch('submit')}
              className={`w-fit p-2 text-black  disabled:pointer-events-auto disabled:cursor-not-allowed `}
            >
              <i className="fa-solid text-xl fa-magnifying-glass te"></i>
            </Button>
            {filters?.search && (
              <Button
                onClick={() => handleSearch('clear')}
                className={`w-fit ml-2 p-2 px-3 text-white bg-red-500  disabled:pointer-events-auto disabled:cursor-not-allowed `}
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </Button>
            )}
          </div>
        </div>
      </div>
      <ScrollArea className="w-full max-h-[72vh] overflow-y-auto px-2 scrollbar-thin sm:max-h-[50vh] lg:max-h-[60vh] xl:max-h-[70vh] 2xl:max-h-[74vh]">
        <ScrollBar orientation="horizontal"></ScrollBar>
        <div>
          {loadingQuery ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2">
              {/* <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading... */}
              <Loader loader={loadingQuery} />
            </div>
          ) : (
            <>
              {customerData?.length > 0 &&
                customerData?.map((item: Resources, index: number) => (
                  <div key={index}>
                    <CustomListing
                      key={index}
                      data={item}
                      setEnableModal={setScormModal}
                      loginVal={loginValue?.id}
                      loginValue={loginValue}
                      userProfileData={userProfileData}
                    />
                  </div>
                ))}
            </>
          )}
        </div>
      </ScrollArea>
      {customerData?.length > 9 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
            Page {filters.first + 1} of{' '}
            {Math.ceil((customerCount ?? 0) / filters.rows)}
          </div>

          <div className="flex items-center justify-center space-x-6 lg:space-x-8">
            {/* <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Rows per page</p>
            <select
              title="pagination"
              value={`${filters.rows}`}
              onChange={(e) => {
                setFilters((prevFilters: any) => ({
                  ...prevFilters,
                  rows: Number(e.target.value),
                  first: 0,
                }))
                // table.setPageSize(Number(e.target.value))
              }}
            >
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <option key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </option>
              ))}
            </select>
          </div> */}

            <PaginationSelect
              rows={filters.rows}
              onChange={(e: any) => handleRowsPagination(e.target.value)}
            />

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => handlePagination(0)}
                disabled={filters.first === 0}
              >
                <span className="sr-only">Go to first page</span>
                <DoubleArrowLeftIcon className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => handlePagination(filters?.first - 1)}
                disabled={filters?.first === 0}
              >
                <span className="sr-only">Go to previous page</span>
                <ChevronLeftIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="h-8 w-8 p-0"
                onClick={() => handlePagination(filters.first + 1)}
                disabled={
                  (filters.first + 1) * filters.rows > (customerCount ?? 0) ||
                  Math.ceil((customerCount ?? 0) / filters.rows) ==
                    filters.first + 1
                }
              >
                <span className="sr-only">Go to next page</span>
                <ChevronRightIcon className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() =>
                  handlePagination(
                    Math.ceil((customerCount ?? 0) / filters.rows) - 1
                  )
                }
                disabled={
                  (filters.first + 1) * filters.rows > (customerCount ?? 0) ||
                  Math.ceil((customerCount ?? 0) / filters.rows) ==
                    filters.first + 1
                }
              >
                <span className="sr-only">Go to last page</span>
                <DoubleArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* SCROM MODAL */}

      {scormModal?.isModal && (
        <ScormModal {...scormModal} setEnableModal={setScormModal} />
        // <ScormModal setEnableModal={setScormModal} />
      )}
    </div>
  )
}
// type CustomListingType = {
//   data: Resources
//   key: number
//   loginVal: number
//   setEnableModal: (e: ModalType) => unknown
// }
const CustomListing = (props: any) => {
  const circleCircumference = 2 * Math.PI * 16

  const strokeDashoffset =
    circleCircumference - (+props?.data?.completion / 100) * circleCircumference
  console.log({ strokeDashoffset, circleCircumference })
  const CourseAnalytics = [
    {
      title: 'Completion',
      value: '',
      type: '',
      icon: (
        <div className="flex justify-end  items-center w-24 relative ">
          <svg className=" w-full relative  " width="80" height="80">
            <circle
              cx="70"
              cy="40"
              r={22}
              stroke="lightgray"
              strokeWidth="2"
              fill="transparent"
            />
            {props?.data?.completion > 0 && (
              <circle
                cx="70"
                cy="40"
                r={22}
                stroke="#fecc07"
                strokeWidth="2"
                fill="transparent"
                strokeDasharray={strokeDashoffset}
                strokeDashoffset={circleCircumference}
                className="transition-all duration-300"
              />
            )}
          </svg>
          <span
            className={`absolute text-xs ${props?.data?.completion == 100 ? 'right-2' : 'right-4'}    font-bold`}
          >
            {props?.data?.completion ?? 0}%
          </span>
        </div>
      ),
    },
    {
      title: 'Enroll Date',
      value: formatDateTime(props?.data?.enroll_time),
      type: '',
      icon: (
        <div className="flex justify-center items-center w-12 h-12 rounded-full bg-primary relative">
          <i className="fa-solid fa-calendar-week p-2 w-fit rounded-full bg-primary text-center text-lg"></i>
        </div>
      ),
    },
    {
      title: 'Start Date',
      value: formatDateTime(props?.data?.start_time),
      type: '',
      icon: (
        <div className="flex justify-center items-center w-12 h-12 rounded-full bg-primary relative">
          <i className="fa-solid fa-calendar-days p-2 w-fit rounded-full bg-primary text-center  text-lg"></i>
        </div>
      ),
    },

    {
      title: 'Time Spend',
      value: secondsToHMS(+props?.data?.time_spend),
      type: '',
      icon: (
        <div className="flex justify-center items-center w-12 h-12 rounded-full bg-primary relative">
          <i className="fa-solid fa-stopwatch  p-2 w-fit rounded-full bg-primary text-center text-lg"></i>
        </div>
      ),
    },
    {
      title: 'Final Exam Score',
      value: '',
      type: '',
      icon: (
        <div className="flex justify-center items-center w-12 h-12 rounded-full bg-primary  relative">
          <i className="fa-regular fa-paste  p-2 w-fit rounded-full bg-primary text-center text-xl"></i>
        </div>
      ),
    },
  ]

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

  console.log({ VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER })

  const encryptedString = encryptData(sessionData, VITE_PLAYER_SECRET)
  return (
    <div className="  w-full py-2 rounded-sm my-2 ">
      <div className="bg-secondary-foreground p-2 border border-b-0 rounded-t-md  flex justify-center text-center md:justify-between items-center flex-col gap-2 md:flex-row">
        {/* name */}
        <div className="font-medium">
          {props?.data?.name ?? props?.data?.title}
        </div>

        {/* action buttons */}
        <>
          {props?.data?.is_completed ? (
            <>
              <div className="flex divide-x divide-gray-800 row">
                <Link
                  to={
                    VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER === 'true'
                      ? `${VITE_PLAYER_URL}lms/data-ehs?data=${encryptedString}`
                      : `${VITE_PLAYER_URL}lms/player/${props?.data.course_id}`
                  }
                >
                  <Button className=" text-black rounded-lg align-middle select-none font-sans font-bold text-center uppercase transition-all disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none text-xs py-3 px-6    shadow-md shadow-gray-900/10 hover:shadow-lg hover:shadow-gray-900/20 focus:opacity-[0.85] focus:shadow-none active:opacity-[0.85] active:shadow-none rounded-r-none border-r-0">
                    Review Course
                  </Button>
                </Link>
                <Link
                  to={`${VITE_AWS_CERTIFICATE_BASE_URL}${props?.data?.certificate_url}`}
                  target="_blank"
                >
                  <Button className=" text-black rounded-lg align-middle select-none font-sans font-bold text-center uppercase transition-all disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none text-xs py-3 px-6    shadow-md shadow-gray-900/10 hover:shadow-lg hover:shadow-gray-900/20 focus:opacity-[0.85] focus:shadow-none active:opacity-[0.85] active:shadow-none rounded-l-none">
                    View Certificate
                  </Button>
                </Link>
              </div>
            </>
          ) : props?.data?.is_custom ? (
            <>
              <Button className=" text-black rounded-lg">
                <a
                  href={`/scorm.html?cid=${props?.data?.id}&uid=${props?.loginVal}`}
                  // href={`/scorm.html?cid=8&uid=${props?.loginVal}`}
                >
                  Start Course
                </a>
              </Button>
            </>
          ) : (
            <>
              <Button className=" text-black rounded-lg">
                <Link
                  to={`${props?.data?.id}?uc=${props?.data?.user_course_id}`}
                >
                  Start Course
                </Link>
              </Button>
            </>
          )}
        </>
      </div>
      {/* <Separator className=" px-2 mx-auto text-white bg-white w-full h-0.5 my-2" /> */}
      <div className=" grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 border-b border-l border-r px-2  py-4 rounded-b-md shadow-sm  ">
        {CourseAnalytics?.map((item, index: number) => (
          <div
            key={index}
            className=" flex   p-2 rounded-xl py-3 items-center justify-center  border border-secondary  relative    cursor-pointer hover:shadow-md "
          >
            <div className=" w-full font-medium  ">
              <p>{item?.title}</p>

              {item?.value !== '' && (
                <span className=" font-normal text-xs">{item?.value} </span>
              )}
            </div>
            <div className="w-full flex-1">{item?.icon}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// import { useEffect, useMemo, useState } from 'react'
// import {
//   ColumnDef,
//   SortingState,
//   VisibilityState,
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   getSortedRowModel,
//   useReactTable,
// } from '@tanstack/react-table'

// import {
//   DoubleArrowLeftIcon,
//   DoubleArrowRightIcon,
// } from '@radix-ui/react-icons'
// import { ChevronLeftIcon, ChevronRightIcon } from '@radix-ui/react-icons'

// import { Button } from '../../../ui/button'
// import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '../../../ui/table'
// import { displayDateNew, secondsToHMS } from '../../../utils/helper'
// import { useCoursesQuery } from '../../../../app/services/courses'
// import { useAppSelector } from '../../../../app/hooks'
// import { Input } from '../../../ui/input'
// import { RootState } from '../../../../app/store'
// import { Link } from 'react-router-dom'
// import PaginationSelect from '../../../common/pagination/pagination-select'
// import { toast } from '../../../ui/use-toast'
// import Loader from '../../../Loader/Loader'

// export type Resources = {
//   id: number
//   name: string
//   title: string
//   completion: number
//   enroll_time: string
//   time_spend: string
//   status: string
//   certificate_url: string
//   is_completed: boolean
//   start_time: Date
//   course_duration: string
//   completion_date: string
//   hours:string
// }

// const initialFilters = {
//   first: 0,
//   rows: 10,
// }

// export default function CourseDataListing() {
//   const { value: loginValue } = useAppSelector(
//     (state: RootState) => state.login
//   )

//   const [sorting, setSorting] = useState<SortingState>([])
//   const [searchQuery, setSearchQuery] = useState<any>(null)
//   const [filters, setFilters] = useState<any>(initialFilters)
//   const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})

//   const { isLoading, currentData, refetch }: any = useCoursesQuery(
//     new URLSearchParams({
//       ...filters,
//       user_id: loginValue?.id?.toString(),
//     }).toString(),
//     {
//       refetchOnMountOrArgChange: true,
//     }
//   )

//   const customerData = useMemo(
//     () =>
//       Array.isArray(currentData?.response?.data)
//         ? currentData?.response?.data
//         : [],
//     [currentData]
//   )

//   const customerCount = useMemo(
//     () =>
//       Array.isArray(currentData?.response?.count)
//         ? +currentData?.response?.count[0]?.course_count
//         : 0,
//     [currentData]
//   )

//   const columns: ColumnDef<Resources>[] = [
//     {
//       accessorKey: 'name',
//       header: 'Training',
//       cell: ({ row }) => row.getValue('name'),
//     },
//     {
//       accessorKey: 'enroll_time',
//       header: 'Enrollment Date',
//       cell: ({ row }) => displayDateNew(row.original.enroll_time),
//     },
//     {
//       accessorKey: 'course_duration',
//       header: 'Course Duration',
//       cell: ({ row }) => `${row.original.hours} Hr(s)` || 'N/A',
//     },
//     {
//       accessorKey: 'time_spend',
//       header: 'Time Spent',
//       cell: ({ row }) => <div className=' text-nowrap'>{(secondsToHMS(+row.original.time_spend))}</div> ,
//     },
//     {
//       accessorKey: 'completion_date',
//       header: 'Completion Date',
//       cell: ({ row }) => displayDateNew(row.original.completion_date ),
//     },
//     {
//       accessorKey: 'completion',
//       header: 'Progress',
//       cell: ({ row }) => (
//         <div className="flex items-center gap-2">
//           <div className="w-20 h-2 bg-gray-200 rounded-full">
//             <div
//               className="h-2 bg-yellow-400 rounded-full transition-all"
//               style={{ width: `${row.original.completion}%` }}
//             />
//           </div>
//           <span className="text-sm">{row.original.completion}%</span>
//         </div>
//       ),
//     },
//     {
//       accessorKey: 'action',
//       header: 'Action',
//       cell: ({ row }) => (
//         <div className="flex gap-2">
//           {row.original.is_completed ? (
//             <>
//               <Button variant="outline" size="sm" asChild>
//                 <Link to={`/review/${row.original.id}`}>Review</Link>
//               </Button>
//               <Button variant="outline" size="sm" asChild>
//                 <Link to={row.original.certificate_url}>Certificate</Link>
//               </Button>
//             </>
//           ) : (
//             <Button size="sm" asChild>
//               <Link to={`/start/${row.original.id}`}>Start Course</Link>
//             </Button>
//           )}
//         </div>
//       ),
//     },
//   ]

//   const table = useReactTable({
//     data: customerData,
//     columns,
//     onSortingChange: setSorting,
//     getCoreRowModel: getCoreRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//     getSortedRowModel: getSortedRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     onColumnVisibilityChange: setColumnVisibility,
//     state: {
//       sorting,
//       columnVisibility,
//     },
//   })

//   function handlePagination(page: number) {
//     if (page < 0) return
//     setFilters((prev) => ({ ...prev, first: page }))
//   }

//   const handleSearch = (type: string) => {
//     if (!searchQuery?.trim()) {
//       return toast({
//         variant: 'destructive',
//         title: 'Please enter search keyword',
//       })
//     }
//     setFilters((prev) =>
//       type === 'clear'
//         ? { ...prev, search: null, first: 0 }
//         : { ...prev, search: searchQuery, first: 0 }
//     )
//   }

//   return (
//     <div className="w-full bg-white rounded-md px-2 h-[90vh]">
//       <div className="flex items-center justify-end gap-2 mt-3">
//         <div className="border rounded-md p-0.5 border-secondary">
//           <div className="flex">
//             <Input
//               value={searchQuery}
//               placeholder="Search"
//               onChange={(e) => setSearchQuery(e.target.value)}
//               onKeyDown={(e) => e.key === 'Enter' && handleSearch('submit')}
//               className="border-none rounded-none"
//             />
//             <Button
//               onClick={() => handleSearch('submit')}
//               className="w-fit p-2 text-black"
//             >
//               <i className="fa-solid fa-magnifying-glass text-xl"></i>
//             </Button>
//             {filters.search && (
//               <Button
//                 onClick={() => handleSearch('clear')}
//                 className="w-fit ml-2 p-2 px-3 text-white bg-red-500"
//               >
//                 <i className="fa-solid fa-xmark text-xl"></i>
//               </Button>
//             )}
//           </div>
//         </div>
//       </div>

//       <ScrollArea className="w-full max-h-[72vh] overflow-y-auto">
//         <ScrollBar orientation="horizontal" />
//         <Table>
//           <TableHeader className="bg-gray-50">
//             {table.getHeaderGroups().map((headerGroup) => (
//               <TableRow key={headerGroup.id}>
//                 {headerGroup.headers.map((header) => (
//                   <TableHead key={header.id}>
//                     {flexRender(
//                       header.column.columnDef.header,
//                       header.getContext()
//                     )}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//           <TableBody>
//             {isLoading ? (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-24 text-center"
//                 >
//                   <Loader loader={isLoading} />
//                 </TableCell>
//               </TableRow>
//             ) : table.getRowModel().rows?.length ? (
//               table.getRowModel().rows.map((row) => (
//                 <TableRow key={row.id} className="hover:bg-gray-50">
//                   {row.getVisibleCells().map((cell) => (
//                     <TableCell key={cell.id}>
//                       {flexRender(
//                         cell.column.columnDef.cell,
//                         cell.getContext()
//                       )}
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-24 text-center"
//                 >
//                   No results.
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </ScrollArea>

//       <div className="flex items-center justify-end space-x-2 py-4">
//         <div className="flex-1 text-sm font-medium">
//           Page {filters.first + 1} of {Math.ceil(customerCount / filters.rows)}
//         </div>

//         <div className="flex items-center space-x-6">
//           <PaginationSelect
//             rows={filters.rows}
//             onChange={(e) =>
//               setFilters((prev) => ({
//                 ...prev,
//                 rows: Number(e.target.value),
//                 first: 0,
//               }))
//             }
//           />

//           <div className="flex items-center space-x-2">
//             <Button
//               variant="outline"
//               className="h-8 w-8 p-0"
//               onClick={() => handlePagination(filters.first - 1)}
//               disabled={filters.first === 0}
//             >
//               <ChevronLeftIcon className="h-4 w-4" />
//             </Button>
//             <Button
//               variant="outline"
//               className="h-8 w-8 p-0"
//               onClick={() => handlePagination(filters.first + 1)}
//               disabled={(filters.first + 1) * filters.rows > customerCount}
//             >
//               <ChevronRightIcon className="h-4 w-4" />
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
