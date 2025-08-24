import { useState, useEffect, useRef, useMemo } from 'react'
import {
  Search,
  // X,
  BookOpen,
  GraduationCap,
  AlertCircle,
  Check,
} from 'lucide-react'
import { Input } from '../../ui/input'
import { Badge } from '../../ui/Badge'
import { ScrollArea } from '../../ui/scroll-area'
import { Button } from '../../ui/button'
import { Separator } from '../../ui/separator'
import { Card, CardContent } from '../../ui/card'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
import { useGlobalCoursesQuery } from '../../../app/services/courses'

import { StripePaymentModal } from '../stripe/stripe-payment-modal'

import { useNavigate } from 'react-router-dom'
const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL
export default function SearchableDropdown() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Add this inside your CourseDataTable component
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<{
    courseId: number
    courseName: string
    price: number
  } | null>(null)

  const navigate = useNavigate()
  // APi
  const { currentData, refetch }: any = useGlobalCoursesQuery(
    {
      user_id: Number(loginValue?.id),
    },
    {
      refetchOnMountOrArgChange: false,
    }
  )

  const myLibraryCourses = useMemo(() => {
    if (Array.isArray(currentData?.response?.myCourses)) {
      return currentData.response.myCourses.map((course: any) => {
        return {
          ...course,
          status:
            +course.total_count >= +course.total_quantity
              ? 'housefull'
              : 'available',
        }
      })
    } else return []
  }, [currentData?.response])

  const availableCourses = useMemo(() => {
    if (Array.isArray(currentData?.response?.availableCourses)) {
      return currentData.response.availableCourses.filter((course: any) => {
        return !myLibraryCourses.some(
          (libCourse: any) => libCourse.course_id === course.course_id
        )
      })
    } else return []
  }, [currentData?.response])

  // Filter and sort My Library courses
  const filteredMyLibrary = useMemo(() => {
    return myLibraryCourses
      .filter((course: any) =>
        course?.course_name?.toLowerCase()?.includes(searchTerm?.toLowerCase())
      )
      .sort((a: any, b: any) => {
        if (a.status === 'available' && b.status !== 'available') return -1
        if (a.status !== 'available' && b.status === 'available') return 1
        return 0
      })
  }, [myLibraryCourses, searchTerm])

  // Filter Available courses and sort by suggested categories
  const [sortedAvailable] = useMemo(() => {
    const filtered = availableCourses?.filter((course: any) =>
      course.course_name?.toLowerCase()?.includes(searchTerm?.toLowerCase())
    )

    const suggestedCategoryIds = new Set(
      filteredMyLibrary.map((c: any) => c.category_id)
    )
    const sorted = [...filtered].sort((a: any, b: any) => {
      const aSuggested = suggestedCategoryIds.has(a.category_id)
      const bSuggested = suggestedCategoryIds.has(b.category_id)
      if (aSuggested && !bSuggested) return -1
      if (!aSuggested && bSuggested) return 1
      return a.course_name.localeCompare(b.course_name)
    })

    return [sorted]
  }, [availableCourses, searchTerm, filteredMyLibrary])

  // Handle click outside to close dropdown
  function handleClickOutside(event: MouseEvent | null) {
    if (
      dropdownRef.current &&
      (event === null || !dropdownRef.current.contains(event.target as Node))
    ) {
      setIsOpen(false)
    }
  }

  useEffect(() => {
    function onDocumentMouseDown(event: MouseEvent) {
      handleClickOutside(event)
    }

    document.addEventListener('mousedown', onDocumentMouseDown)
    return () => {
      document.removeEventListener('mousedown', onDocumentMouseDown)
    }
  }, [])

  // Handle enroll button click
  // const handleRenewCertificate = async (
  //   course_id?: number,
  //   course_price?: number
  // ) => {
  //   try {
  //     const deleteCart = await fetch(
  //       `${VITE_ADD_CART_API_URL}delete_bulk_cart`,
  //       {
  //         method: 'POST',
  //         headers: {
  //           Accept: 'application/json',
  //           'Content-Type': 'application/json',
  //         },
  //         body: JSON.stringify({
  //           session_id: loginValue.session_id,
  //         }),
  //       }
  //     )

  //     console.log(deleteCart)
  //     const response = await fetch(`${VITE_ADD_CART_API_URL}add_cart`, {
  //       method: 'POST',
  //       headers: {
  //         Accept: 'application/json',
  //         'Content-Type': 'application/json',
  //       },
  //       // Cookies.get('_hazwoper_cart')
  //       body: JSON.stringify({
  //         session_id: loginValue.session_id,
  //         course_id: course_id,
  //         price: course_price,
  //         qnty: 1,
  //         product_id: 0,
  //       }),
  //     })

  //     if (!response.ok) {
  //       throw new Error(`Failed to add course to cart: ${response.statusText}`)
  //     }

  //     // Navigate to the online-training page with an absolute path
  //     return (window.location.href = `${VITE_HAZWOPER_URL}checkout`) // Ensure `VITE_HAZWOPER_URL` ends with `/`
  //   } catch (error) {
  //     console.error('Error in handleRenewCertificate:', error) // Log the error
  //     return error
  //   }
  // }

  // Replace your existing handleRenewCertificate function with this:
  const handleRenewCertificate = async (
    courseId?: number,
    coursePrice?: number
  ) => {
    // Find the course details
    const course = availableCourses.find((c: any) => c.course_id === courseId)
    if (!course) return

    // Get price from first order or use default
    const price = coursePrice || course.orders[0]?.unit_price || 0

    // Set the selected course for the payment modal
    setSelectedCourse({
      courseId: courseId || 0,
      courseName: course.course_name,
      price: price,
    })

    // Open the payment modal
    setPaymentModalOpen(true)
  }

  // Get status badge color
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return (
          <Badge className="ml-2 bg-green-500 hover:bg-green-600 rounded-md gap-1">
            <Check className="h-3 w-3" />
            Available
          </Badge>
        )
      case 'housefull':
        return (
          <Badge className="ml-2 bg-amber-500 hover:bg-amber-600 rounded-md gap-1">
            <AlertCircle className="h-3 w-3" />
            Housefull
          </Badge>
        )
      case 'inactive':
        return (
          <Badge className="ml-2 bg-red-500 hover:bg-red-600 rounded-md gap-1">
            <AlertCircle className="h-3 w-3" />
            Inactive
          </Badge>
        )
      default:
        return null
    }
  }

  return (
    <div className="relative w-full max-w-md" ref={dropdownRef}>
      {/* Search Input */}
      <div className="relative" data-tour="search-bar">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search Training"
          className="w-full pl-8 pr-10"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            if (e.target.value) {
              setIsOpen(true)
            }
          }}
          onFocus={() => setIsOpen(true)}
        />
        {searchTerm && (
          <button
            className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
            onClick={() => {
              setSearchTerm('')
              setIsOpen(false)
            }}
          >
            {/* <X className="h-4 w-4" /> */}
            <span className="sr-only">Clear search</span>
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-1 w-[100vw] sm:w-[800px] max-w-[95vw] rounded-md border bg-background shadow-lg">
          {/* <div className="grid grid-cols-[3fr] sm:grid-cols-[2fr_3fr] divide-y sm:divide-x "> */}
          <div className="flex flex-col-reverse sm:grid sm:grid-cols-[2fr_3fr] divide-y sm:divide-x">
            {/* Available Courses Column */}
            <div className="p-2">
              <div
                className="flex items-center gap-2 px-2 py-1.5 text-md font-bold cursor-pointer"
                onClick={() =>
                  (window.location.href = `${VITE_HAZWOPER_URL}online-courses`)
                }
              >
                <GraduationCap className="h-6 w-6 text-green-500" />
                <span>Available Courses</span>
                <span className="text-xs text-green-500">
                  ({sortedAvailable.length})
                </span>
              </div>
              <Separator className="my-1" />
              <ScrollArea className="sm:h-[500px] h-[250px] pr-3">
                {sortedAvailable.length > 0 ? (
                  <div className="space-y-3 pt-1">
                    {sortedAvailable.map((course: any) => (
                      <Card
                        key={course.course_id}
                        className="overflow-hidden bg-gray-100 shadow-md transition-transform transform hover:scale-105"
                      >
                        <CardContent className="p-3">
                          <div className="flex gap-3">
                            {/* <img
                              src={course.banner || '/placeholder.svg'}
                              alt={`${course.name} banner`}
                              className="h-16 w-24 rounded-md object-cover"
                            /> */}
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-small text-sm text-gray-700">
                                  {course.course_name}
                                </span>
                                <Button
                                  size="sm"
                                  className="h-7 px-2 text-xs bg-yellow-400 hover:bg-yellow-500 text-black shadow-md hover:shadow-lg transition-shadow"
                                  onClick={() =>
                                    handleRenewCertificate(
                                      course.course_id,
                                      course.price
                                    )
                                  }
                                >
                                  <i className="fa-solid fa-cart-shopping mr-1"></i>
                                  Buy
                                </Button>
                              </div>
                              <div className="mt-2 text-xs font-normal text-green-500">
                                <div className="flex justify-between">
                                  {/* <span>ID: {course.id}</span> */}
                                  <span>{course.duration} hours</span>
                                  <span className="text-lg font-semibold">
                                    ${course.price}
                                  </span>
                                </div>
                                {/* <div className="flex justify-between mt-1">
                                  <span>
                                    Expires:{' '}
                                    {new Date(
                                      course.expiry_date           
                                    ).toLocaleDateString()}
                                  </span>
                                </div> */}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                    No available courses found
                  </div>
                )}
              </ScrollArea>
            </div>
            {/* My Library Column */}
            <div className="p-2 bg-blue-50">
              <div
                className="flex items-center gap-2 px-2 py-1.5 text-md font-bold cursor-pointer"
                onClick={() => navigate(`/admin/courses`)}
              >
                <BookOpen className="h-6 w-6 text-blue-500" />
                <span>My Library</span>
                <span className="text-xs text-blue-500">
                  ({filteredMyLibrary.length})
                </span>
              </div>
              <Separator className="my-1" />
              <ScrollArea className="sm:h-[500px] h-[250px]  pr-3 ">
                {filteredMyLibrary.length > 0 ? (
                  <div className="space-y-3 pt-1">
                    {filteredMyLibrary.map((course: any) => (
                      <Card
                        key={course.course_id}
                        className="overflow-hidden bg-gray-100 shadow-md transition-transform transform hover:scale-105 cursor-pointer"
                        onClick={() => {
                          navigate(`/admin/courses/${course?.course_id}`)
                          handleClickOutside(null) // manually close the dropdown
                        }}
                      >
                        <CardContent className="p-3">
                          <div className="flex gap-3">
                            {/* <img
                              src={course.banner || '/placeholder.svg'}
                              alt={`${course.name} banner`}
                              className="h-16 w-24 rounded-md object-cover"
                            /> */}
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-700">
                                  {course.course_name}
                                </span>
                                {getStatusBadge(course.status)}
                              </div>
                              <div className="mt-2 text-xs font-semibold text-gray-500">
                                <div className="flex justify-between">
                                  {/* <span>ID: {course.id}</span> */}
                                  <span>{course.duration} hours</span>
                                  <span className="text-lg">
                                    {course.total_count}/{course.total_quantity}{' '}
                                    <span className="text-xs">Seats</span>
                                  </span>
                                </div>
                                {/* <div className="flex justify-between mt-1">
                                  <span>
                                    Expires:{' '}
                                    {new Date(
                                      course.expiry_date
                                    ).toLocaleDateString()}
                                  </span>
                                </div> */}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                    No courses found in your library
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>

          {/* <Separator className="my-1" /> */}
          {/* <div className="p-2 text-center text-xs text-muted-foreground">
            {filteredMyLibrary.length + filteredAvailable.length} courses found
          </div> */}
        </div>
      )}
      {selectedCourse && (
        <StripePaymentModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          courseId={selectedCourse.courseId}
          courseName={selectedCourse.courseName}
          initialPrice={selectedCourse.price}
          userId={Number(loginValue?.id)}
          refetch={refetch}
        />
      )}
    </div>
  )
}
