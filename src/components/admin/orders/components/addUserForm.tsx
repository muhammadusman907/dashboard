import type React from 'react'

import { useEffect, useMemo, useState } from 'react'
import { Input } from '../../../ui/input'
import { Button } from '../../../ui/button'
import Papa from 'papaparse'
import { Form, FormControl, FormItem, FormMessage } from '../../../ui/form'
import { Separator } from '../../../ui/separator'
import {
  Controller,
  type SubmitHandler,
  useFieldArray,
  useForm,
} from 'react-hook-form'
import { z } from 'zod'
import { useParams, useSearchParams } from 'react-router-dom'
import {
  useOrderAddUserMutation,
  useOrderViewQuery,
} from '../../../../app/services/orders'
import { toast } from '../../../ui/use-toast'
import { useFindAllWorkersQuery } from '../../../../app/services/api'
import { useAppSelector } from '../../../../app/hooks'
import type { RootState } from '../../../../app/store'
import { MultiSelect } from './../../../ui/multiselect/index'
import { Tabs, TabsContent } from '../../../ui/tabs'
import {
  // AlertCircle,
  CheckCircle2,
  Download,
  FileUp,
  Loader2,
  Users,
  X,
} from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../../ui/accordion'
import { Badge } from '../../../ui/Badge'

import { Alert, AlertDescription, AlertTitle } from '../../../ui/alert'
// import { Link } from 'react-router-dom'
import EnhancedRegistrationAlert from './Guidenes'

const ProfileUpdateSchema = z.object({
  courses: z.array(
    z.object({
      course_id: z.number(),
      course_name: z.string(),
      order_id: z.number(),
      seats_bought: z.number(),
      selectedWorkers: z.array(z.string()).optional(),
      userDetails: z.array(
        z.object({
          course_id: z.number(),
          order_id: z.number(),
          user_id: z.number().optional(),
          userId: z.number().optional(),
          first_name: z.string(),
          last_name: z.string(),
          email: z
            .string()
            .email({ message: 'Please enter a valid email address' }),
          leader_id: z.number(),
          // Flag to track if this is a pending user (not yet registered)
          isPending: z.boolean().optional(),
        })
      ),
    })
  ),
})

const initialFilters = {
  page: 0,
  start: 0,
  rows: 1000,
  search: '',
}
interface UserDataItem {
  user_id: number
  completion: number
  course_id: number
  email: string
  first_name: string
  full_name: string
  id: number
  last_name: string
  order_id: number
  user_name: string
  user_type: string
}

export const AddUserForm = () => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const course_id = searchParams.get('course_id')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState('form')
  const [csvImported, setCsvImported] = useState<Record<number, boolean>>({})
  const [pendingWorkerOptions, setPendingWorkerOptions] = useState<
    { value: string; label: string; courseIndex: number }[]
  >([])
  const [orderAddUser] = useOrderAddUserMutation()

  const { currentData, refetch }: any = useOrderViewQuery(`${id}`, {
    refetchOnMountOrArgChange: true,
  })

  const { currentData: workerListing } = useFindAllWorkersQuery(
    {
      ...initialFilters,
      userId: Number(loginValue?.id),
      type: 'adduser',
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )
  const workerList = useMemo(() => {
    if (!course_id) return workerListing?.response?.result

    const courseIdNum = Number(course_id)
    if (isNaN(courseIdNum)) return []

    const assignedUserIds: number[] =
      currentData?.response?.userData
        ?.filter((user: UserDataItem) => user.course_id === courseIdNum)
        ?.map((user: UserDataItem) => user.user_id) || []

    return (
      workerListing?.response?.result?.filter((worker) => {
        return !assignedUserIds.includes(worker.user_id)
      }) || []
    )
  }, [
    course_id,
    currentData?.response?.userData,
    workerListing?.response?.result,
  ])

  const form = useForm<z.infer<typeof ProfileUpdateSchema>>({
    defaultValues: {
      courses: [],
    },
  })

  const { fields: courseFields } = useFieldArray({
    control: form.control,
    name: 'courses',
  })

  const workerOptions = useMemo(
    () =>
      workerList?.map((worker) => ({
        label: `${worker.full_name} - ${worker.email}`,
        value: String(worker.user_id),
      })) || [],
    [workerList]
  )
  console.log(workerOptions.length, { workerOptions })
  // Initialize form with data from API
  useEffect(() => {
    if (currentData?.response) {
      const { orders, userData } = currentData.response

      // course_id from URL or prop
      const searchParams = new URLSearchParams(location.search)
      const course_id = searchParams.get('course_id') // Optional: pass this as prop instead

      // FILTER orders by course_id (if present)
      const filteredOrders = course_id
        ? orders.filter((order: any) => order.course_id === +course_id)
        : orders

      // FILTER userData by course_id (if present)
      const filteredUsers = course_id
        ? userData.filter((user: any) => user.course_id === +course_id)
        : userData

      // Group users by course_id
      const usersByCourse = filteredUsers.reduce((acc: any, user: any) => {
        if (!acc[user.course_id]) acc[user.course_id] = []
        acc[user.course_id].push(user)
        return acc
      }, {})

      // Create filtered coursesData
      const coursesData = filteredOrders.map((order: any) => {
        const courseUsers = usersByCourse[order.course_id] || []

        const userDetails = Array(order.seats_bought)
          .fill(0)
          .map((_, index) => {
            const user = courseUsers[index]
            return {
              course_id: order.course_id,
              order_id: order.order_id,
              leader_id: order.leader_id,
              user_id: user?.user_id,
              first_name: user?.first_name || '',
              last_name: user?.last_name || '',
              email: user?.email || '',
              isPending: false,
            }
          })

        return {
          course_id: order.course_id,
          course_name: order.course_name,
          order_id: order.order_id,
          seats_bought: order.seats_bought,
          selectedWorkers: [],
          userDetails,
        }
      })

      // Set to form
      form.reset({ courses: coursesData })
    }
  }, [currentData?.response, form])

  // useEffect(() => {
  //   if (currentData?.response) {
  //     const { orders, userData } = currentData.response

  //     // Group users by course_id
  //     const usersByCourse = userData.reduce(
  //       (
  //         acc: any,
  //         user: {
  //           completion: number
  //           course_id: number
  //           email: string
  //           first_name: string
  //           full_name: string
  //           id: number
  //           last_name: string
  //           order_id: number
  //           user_id: number
  //           user_name: string
  //           user_type: string
  //         }
  //       ) => {
  //         if (!acc[user.course_id]) {
  //           acc[user.course_id] = []
  //         }
  //         acc[user.course_id].push(user)
  //         return acc
  //       },
  //       {}
  //     )

  //     // Create courses array for form
  //     const coursesData = orders.map((order: any) => {
  //       const courseUsers = usersByCourse[order.course_id] || []

  //       // Create user details array with the correct size based on seats_bought
  //       const userDetails = Array(order.seats_bought)
  //         .fill(0)
  //         .map((_, index) => {
  //           const user = courseUsers[index]
  //           return {
  //             course_id: order.course_id,
  //             order_id: order.order_id,
  //             leader_id: order.leader_id,
  //             user_id: user?.user_id,
  //             first_name: user?.first_name || '',
  //             last_name: user?.last_name || '',
  //             email: user?.email || '',
  //             isPending: false,
  //           }
  //         })

  //       return {
  //         course_id: order.course_id,
  //         course_name: order.course_name,
  //         order_id: order.order_id,
  //         seats_bought: order.seats_bought,
  //         selectedWorkers: [], // courseUsers.map((user: any) => String(user.user_id)),
  //         userDetails,
  //       }
  //     })

  //     form.reset({ courses: coursesData })
  //   }
  // }, [currentData?.response, form])

  const handleApplySelected = (courseIndex: number) => {
    const courseData = form.getValues().courses[courseIndex]
    const seatsBought = courseData.seats_bought
    const registeredUsers = courseData.userDetails.filter(
      (user) => user.user_id
    ).length
    const availableSeats = seatsBought - registeredUsers

    const relevantWorkers = pendingWorkerOptions.filter(
      (option) => option.courseIndex === courseIndex
    )

    if (relevantWorkers.length > availableSeats) {
      toast({
        variant: 'destructive',
        title: 'Seat Limit Exceeded',
        description: `You can only add ${availableSeats} more users to this course.`,
      })
      return
    }

    // Create new user details from selected workers
    const newUserDetails = [...courseData.userDetails]
    // Update form
    // relevantWorkers.forEach((worker) => {
    //   const matchedWorker = workerList.find((w) => w.user_id === +worker.value)
    //   if (matchedWorker) {
    //     const fullName = matchedWorker.full_name?.trim() || ''
    //     const workerEmail = matchedWorker.email

    //     const nameParts = fullName.split(' ')
    //     const firstName = nameParts[0]
    //     const lastName = nameParts.slice(1).join(' ') || ''

    //     // Find first empty slot
    //     const emptyIndex = newUserDetails.findIndex(
    //       (user) =>
    //         !user.user_id && !user.first_name && !user.last_name && !user.email
    //     )

    //     if (emptyIndex >= 0) {
    //       newUserDetails[emptyIndex] = {
    //         ...newUserDetails[emptyIndex],
    //         first_name: firstName,
    //         last_name: lastName,
    //         email: workerEmail,
    //         isPending: true, // Mark as pending until registered
    //         userId: matchedWorker.user_id,
    //       }
    //     }
    //   }
    // })
    // Track existing user identifiers to prevent duplicates
    const existingIdentifiers = new Set(
      newUserDetails
        .filter(
          (user) =>
            user.first_name || user.last_name || user.email || user.user_id
        )
        .map((user) => {
          // Use user_id if available, otherwise use name+email combo
          if (user.user_id) return `id:${user.user_id}`
          return `name:${user.first_name.toLowerCase()}:${user.last_name.toLowerCase()}:${user.email.toLowerCase()}`
        })
    )

    // Update form
    relevantWorkers.forEach((worker) => {
      const matchedWorker = workerList?.find((w) => w.user_id === +worker.value)
      if (matchedWorker) {
        console.log({ matchedWorker })
        const workerEmail = matchedWorker.email.toLowerCase()
        const firstName = matchedWorker.first_name
        const lastName = matchedWorker.last_name

        // Create identifiers for checking
        const userIdIdentifier = `id:${matchedWorker.user_id}`
        const nameEmailIdentifier = `name:${firstName?.toLowerCase()}:${lastName?.toLowerCase()}:${workerEmail}`

        // Check if user already exists in this course
        const duplicateById = existingIdentifiers.has(userIdIdentifier)
        const duplicateByNameEmail =
          existingIdentifiers.has(nameEmailIdentifier)

        if (duplicateById || duplicateByNameEmail) {
          toast({
            variant: 'destructive',
            title: 'Duplicate User',
            description: `${matchedWorker.full_name} (${matchedWorker.email}) is already added to this course`,
          })
          return // Skip this worker
        }

        // Find first empty slot
        const emptyIndex = newUserDetails.findIndex(
          (user) =>
            !user.user_id && !user.first_name && !user.last_name && !user.email
        )

        if (emptyIndex >= 0) {
          newUserDetails[emptyIndex] = {
            ...newUserDetails[emptyIndex],
            first_name: firstName || '',
            last_name: lastName || '',
            email: workerEmail,
            isPending: true,
            userId: matchedWorker.user_id,
          }

          // Add both identifiers to prevent duplicates
          existingIdentifiers.add(userIdIdentifier)
          existingIdentifiers.add(nameEmailIdentifier)
        }
      }
    })
    const updatedCourses = [...form.getValues().courses]
    updatedCourses[courseIndex] = {
      ...updatedCourses[courseIndex],
      userDetails: newUserDetails,
    }

    form.setValue('courses', updatedCourses)

    // Clear selected workers for this course
    setPendingWorkerOptions((prev) =>
      prev.filter((option) => option.courseIndex !== courseIndex)
    )

    toast({
      title: 'Users Added to Form',
      description: "Click 'Register Employees' to complete registration.",
    })
  }
  const handleRemovePendingUser = (courseIndex: number, userIndex: number) => {
    const courses = [...form.getValues().courses]
    const userDetails = [...courses[courseIndex].userDetails]

    // Reset the user details for this slot
    userDetails[userIndex] = {
      ...userDetails[userIndex],
      first_name: '',
      last_name: '',
      email: '',
      isPending: false,
      userId: undefined,
    }

    // Update form
    courses[courseIndex] = {
      ...courses[courseIndex],
      userDetails,
    }

    form.setValue('courses', courses)
  }

  const handleDownloadCSV = () => {
    const headers = ['First Name', 'Last Name', 'Email']
    const rows = [['', '', '']]

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers, ...rows].map((e) => e.join(',')).join('\n')

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', 'add_user_template.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleFileUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    courseIndex: number
  ) => {
    const fileInput = event.target
    const file = fileInput.files?.[0]
    if (!file) {
      return
    }

    // Ensure the file is a CSV
    if (!file || !file.name.endsWith('.csv') || file.type !== 'text/csv') {
      toast({
        variant: 'destructive',
        title: 'Please upload a valid CSV file',
      })
      fileInput.value = ''
      return
    }

    Papa.parse(file, {
      complete: (results: any) => {
        const [headers, ...rows] = results.data

        const courseData = form.getValues().courses[courseIndex]
        const seatsBought = courseData.seats_bought
        const registeredUsers = courseData.userDetails.filter(
          (user) => user.user_id
        ).length
        const availableSeats = seatsBought - registeredUsers

        // Check if the number of rows in CSV exceeds the available seats
        const validRows = rows.filter(
          (row: any) => row.length >= 3 && row[0] && row[1] && row[2]
        )

        if (validRows.length > availableSeats) {
          toast({
            variant: 'destructive',
            title: 'Seat Limit Exceeded',
            description:
              availableSeats === 0
                ? 'There are no more seats available.'
                : `You can add only ${availableSeats} more users.`,
          })
          fileInput.value = ''
          return
        }

        // Ensure the CSV has the required headers
        if (
          headers.includes('First Name') &&
          headers.includes('Last Name') &&
          headers.includes('Email')
        ) {
          // Create a copy of user details to modify
          const newUserDetails = [...courseData.userDetails]

          // Track if we actually imported any valid rows
          let importedAny = false

          validRows.forEach((row: any) => {
            // Find first empty slot
            const emptyIndex = newUserDetails.findIndex(
              (user) =>
                !user.user_id &&
                !user.first_name &&
                !user.last_name &&
                !user.email
            )

            if (emptyIndex >= 0) {
              // Mark this as a pending import
              newUserDetails[emptyIndex] = {
                ...newUserDetails[emptyIndex],
                first_name: row[0],
                last_name: row[1],
                email: row[2],
                isPending: true, // Mark as pending until registered
              }
              importedAny = true
            }
          })

          if (importedAny) {
            // Update form with pending data
            const updatedCourses = [...form.getValues().courses]
            updatedCourses[courseIndex] = {
              ...updatedCourses[courseIndex],
              userDetails: newUserDetails,
            }

            form.setValue('courses', updatedCourses)

            // Mark this course as having imported data
            setCsvImported((prev) => ({ ...prev, [courseIndex]: true }))

            // Show success message
            toast({
              title: 'CSV Imported',
              description: `${validRows.length} users imported. Click "Register Employees" to complete registration.`,
            })
            setActiveTab('form')
          } else {
            toast({
              variant: 'destructive',
              title: 'No users imported',
              description:
                'No empty slots available or no valid data found in CSV.',
            })
          }
        } else {
          toast({
            variant: 'destructive',
            title: 'Invalid CSV Format',
            description: 'Please use the template provided.',
          })
        }
        fileInput.value = ''
      },
    })
  }

  const onSubmit: SubmitHandler<z.infer<typeof ProfileUpdateSchema>> = async (
    values
  ) => {
    try {
      setIsSubmitting(true)

      // Process each course
      for (const course of values.courses) {
        // Filter out users that are pending (not yet registered)
        const pendingUsers = course.userDetails
          .filter(
            (user) =>
              user.isPending && user.first_name && user.last_name && user.email
          )
          .map(({ isPending, ...user }) => {
            console.log(isPending)
            return {
              ...user,
            }
          }) // Remove the isPending flag

        if (pendingUsers.length > 0) {
          await orderAddUser({
            course_id: course?.course_id,
            detailedUser: pendingUsers,
          }).unwrap()
        }
      }

      toast({
        variant: 'success',
        title: 'Users Added Successfully',
      })

      // Clear the CSV imported state
      setCsvImported({})

      refetch()
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: error.data?.response?.message || 'Failed to add users',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleWorkerSelection = (values: string[], courseIndex: number) => {
    // Update form state for selected workers
    const updatedCourses = [...form.getValues().courses]
    updatedCourses[courseIndex] = {
      ...updatedCourses[courseIndex],
      selectedWorkers: values,
    }
    form.setValue('courses', updatedCourses)

    // Update pending worker options
    if (workerList) {
      const selectedOptions = workerList
        .filter((worker) => values.includes(worker.user_id.toString()))
        .map((worker) => ({
          value: worker.user_id.toString(),
          label: `${worker.full_name} - ${worker.email}`,
          courseIndex,
        }))

      // Remove any existing options for this course
      const filteredOptions = pendingWorkerOptions.filter(
        (option) => option.courseIndex !== courseIndex
      )

      setPendingWorkerOptions([...filteredOptions, ...selectedOptions])
    }
  }

  // Count registered users (those with user_id)
  const getRegisteredUsers = (courseIndex: number) => {
    const course = form.getValues().courses[courseIndex]
    return course.userDetails.filter((user) => user.user_id).length
  }

  // Count pending users (those marked as isPending)
  const getPendingUsers = (courseIndex: number) => {
    const course = form.getValues().courses[courseIndex]
    return course.userDetails.filter((user) => user.isPending).length
  }

  // Calculate available seats
  // const getAvailableSeats = (courseIndex: number) => {
  //   const course = form.getValues().courses[courseIndex]
  //   const registeredUsers = getRegisteredUsers(courseIndex)
  //   return course.seats_bought - registeredUsers
  // }

  // Check if there are any pending users to register
  const hasPendingUsers = () => {
    return form
      .getValues()
      .courses.some((course) =>
        course.userDetails.some((user) => user.isPending)
      )
  }

  if (!currentData?.response) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        <span className="ml-2 text-gray-500">Loading order data...</span>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full bg-white rounded-md shadow-sm border border-gray-200"
      >
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-2 text-gray-800">
            Manage Course Registrations
          </h1>
          <p className="text-gray-500 mb-6">
            Add or import users for your purchased courses
          </p>
          <EnhancedRegistrationAlert />
          <Accordion
            type="single"
            className="w-full"
            defaultValue={'course-0'}
            collapsible
          >
            {courseFields
              .filter((courseField) => {
                // console.log({course_id})
                if (course_id) {
                  const currentCourseId = courseField.course_id
                  return currentCourseId === +course_id
                }
                return true // agar course_id nahi diya, sabhi dikhaye
              })
              .map((courseField, courseIndex) => {
                const course = form.getValues().courses[courseIndex]
                const totalSeats = course.seats_bought
                const registeredUsers = getRegisteredUsers(courseIndex)
                const pendingUsers = getPendingUsers(courseIndex)
                const availableSeats = totalSeats - registeredUsers
                return (
                  courseField.course_id !== null && (
                    <AccordionItem
                      key={courseField.id}
                      value={`course-${courseIndex}`}
                      className="border border-gray-200 rounded-lg mb-4 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                    >
                      <AccordionTrigger className="px-4 py-3 hover:no-underline bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full text-left">
                          <div>
                            <h3 className="font-semibold text-lg capitalize">
                              {course.course_name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Order #{course.order_id}
                            </p>
                          </div>
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mt-2 sm:mt-0">
                            {pendingUsers > 0 && (
                              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                                {pendingUsers} pending
                              </Badge>
                            )}
                            <Badge
                              // variant={
                              //   registeredUsers === totalSeats
                              //     ? 'success'
                              //     : 'secondary'
                              // }
                              className={
                                registeredUsers === totalSeats
                                  ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                  : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                              }
                            >
                              <Users className="h-3 w-3 mr-1" />
                              {registeredUsers}/{totalSeats} seats filled
                            </Badge>
                          </div>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent className="px-0">
                        <Tabs
                          defaultValue="form"
                          value={activeTab}
                          onValueChange={setActiveTab}
                          className="w-full"
                        >
                          <div className="px-6 pt-4 pb-2 border-b">
                            <div className="bg-gray-100 p-1 rounded-lg inline-flex w-full max-w-md">
                              <button
                                type="button"
                                onClick={() => setActiveTab('form')}
                                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                                  activeTab === 'form'
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                                }`}
                              >
                                Manual Entry
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveTab('csv')}
                                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                                  activeTab === 'csv'
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-900'
                                }`}
                              >
                                CSV Import
                              </button>
                            </div>
                          </div>

                          <TabsContent value="form" className="p-6">
                            <div className="space-y-6">
                              {availableSeats > 0 ? (
                                <>
                                  <div className="space-y-4">
                                    <h4 className="font-medium">
                                      Add Employees
                                    </h4>
                                    <div className="flex flex-col sm:flex-row gap-4">
                                      <div className="flex-1">
                                        {/* <Controller
                                      name={`courses.${courseIndex}.selectedWorkers`}
                                      control={form.control}
                                      render={() => (
                                        <MultiSelect
                                          options={workerOptions}
                                          onValueChange={(values) =>
                                            handleWorkerSelection(
                                              values.map(String),
                                              courseIndex
                                            )
                                          }
                                          placeholder="Select Employees..."
                                          maxCount={10}
                                          // defaultValue={field.value}
                                        />
                                      )}
                                    /> */}

                                        <Controller
                                          name={`courses.${courseIndex}.selectedWorkers`}
                                          control={form.control}
                                          defaultValue={currentData?.response?.userData?.map(
                                            (user: any) => user.id || []
                                          )}
                                          render={({ field }) => (
                                            <MultiSelect
                                              options={workerOptions}
                                              onValueChange={(values) =>
                                                handleWorkerSelection(
                                                  values.map(String),
                                                  courseIndex
                                                )
                                              }
                                              placeholder="Select Employees..."
                                              maxCount={10}
                                              defaultValue={field.value || []}
                                            />
                                          )}
                                        />
                                      </div>
                                      <Button
                                        type="button"
                                        onClick={() =>
                                          handleApplySelected(courseIndex)
                                        }
                                        disabled={
                                          !pendingWorkerOptions.some(
                                            (o) => o.courseIndex === courseIndex
                                          )
                                        }
                                        className="bg-yellow-400 text-black hover:bg-yellow-500 hover:text-black"
                                      >
                                        Add Selected Employees
                                      </Button>
                                    </div>
                                  </div>

                                  <Separator />
                                </>
                              ) : (
                                <Alert className="mb-6 border-red-200 bg-red-50 text-yellow-800">
                                  <CheckCircle2 className="h-4 w-4" />
                                  <AlertTitle>All seats filled</AlertTitle>
                                  <AlertDescription>
                                    This course has all {totalSeats} seats
                                    filled. To add more users, you&apos;ll need
                                    to purchase additional seats.
                                  </AlertDescription>
                                </Alert>
                              )}

                              <div className="space-y-4">
                                <div className="grid grid-cols-12 gap-4 font-medium text-sm">
                                  <div className="col-span-1">#</div>
                                  <div className="col-span-3 sm:col-span-3">
                                    First Name
                                  </div>
                                  <div className="col-span-3 sm:col-span-3">
                                    Last Name
                                  </div>
                                  <div className="col-span-3 sm:col-span-5">
                                    Email
                                  </div>
                                  {/* <div className="col-span-1">Action</div> */}
                                </div>

                                <Separator />
                                {course.userDetails.map(
                                  (userField, userIndex) =>
                                    userField?.first_name?.trim() !== '' && (
                                      <div
                                        key={userIndex}
                                        className="grid grid-cols-12 gap-4 items-center"
                                      >
                                        <div className="col-span-1 text-sm">
                                          {userIndex + 1}
                                        </div>

                                        <div className="col-span-3 sm:col-span-3">
                                          <Controller
                                            control={form.control}
                                            name={`courses.${courseIndex}.userDetails.${userIndex}.first_name`}
                                            render={({ field }) => (
                                              <FormItem>
                                                <FormControl>
                                                  <Input
                                                    placeholder="First Name"
                                                    {...field}
                                                    // disabled={Boolean(
                                                    //   userField.user_id
                                                    // )}
                                                    readOnly={true}
                                                    className={
                                                      userField.user_id
                                                        ? 'bg-gray-50'
                                                        : userField.isPending
                                                          ? 'border-blue-300 bg-blue-50'
                                                          : ''
                                                    }
                                                  />
                                                </FormControl>
                                                <FormMessage />
                                              </FormItem>
                                            )}
                                          />
                                        </div>

                                        <div className="col-span-3 sm:col-span-3">
                                          <Controller
                                            control={form.control}
                                            name={`courses.${courseIndex}.userDetails.${userIndex}.last_name`}
                                            render={({ field }) => (
                                              <FormItem>
                                                <FormControl>
                                                  <Input
                                                    placeholder="Last Name"
                                                    {...field}
                                                    // disabled={Boolean(
                                                    //   userField.user_id
                                                    // )}
                                                    readOnly={true}
                                                    className={
                                                      userField.user_id
                                                        ? 'bg-gray-50'
                                                        : userField.isPending
                                                          ? 'border-blue-300 bg-blue-50'
                                                          : ''
                                                    }
                                                  />
                                                </FormControl>
                                                <FormMessage />
                                              </FormItem>
                                            )}
                                          />
                                        </div>

                                        <div className="col-span-4 sm:col-span-5 flex items-center">
                                          <Controller
                                            control={form.control}
                                            name={`courses.${courseIndex}.userDetails.${userIndex}.email`}
                                            render={({ field }) => (
                                              <FormItem>
                                                <FormControl>
                                                  <Input
                                                    placeholder="Email"
                                                    {...field}
                                                    // disabled={Boolean(
                                                    //   userField.user_id
                                                    // )}
                                                    readOnly={true}
                                                    className={
                                                      userField.user_id
                                                        ? 'bg-gray-50'
                                                        : userField.isPending
                                                          ? 'border-blue-300 bg-blue-50'
                                                          : ''
                                                    }
                                                  />
                                                </FormControl>
                                                <FormMessage />
                                              </FormItem>
                                            )}
                                          />
                                          <div className="">
                                            {userField.isPending &&
                                              !userField.user_id && (
                                                <Button
                                                  type="button"
                                                  variant="ghost"
                                                  size="icon"
                                                  onClick={() =>
                                                    handleRemovePendingUser(
                                                      courseIndex,
                                                      userIndex
                                                    )
                                                  }
                                                  title="Remove user"
                                                  className="ml-2"
                                                >
                                                  <X className="h-4 w-4 text-red-500" />
                                                </Button>
                                              )}
                                          </div>
                                        </div>
                                      </div>
                                    )
                                )}
                              </div>
                            </div>
                          </TabsContent>

                          <TabsContent value="csv" className="p-6">
                            <div className="space-y-6">
                              {availableSeats > 0 ? (
                                <div className="space-y-6">
                                  <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                                    <h4 className="font-medium flex items-center">
                                      <Download className="h-4 w-4 mr-2" />
                                      CSV Import Instructions
                                    </h4>

                                    <ol className="space-y-3 list-decimal list-inside text-sm">
                                      <li className="flex items-start">
                                        <span className="mr-2">1.</span>
                                        <span>
                                          Download the{' '}
                                          <Button
                                            variant="link"
                                            onClick={handleDownloadCSV}
                                            className="h-auto p-0 text-blue-600"
                                          >
                                            User Import Template
                                          </Button>
                                        </span>
                                      </li>
                                      <li className="flex items-start">
                                        <span className="mr-2">2.</span>
                                        <span>
                                          Open the downloaded template and add
                                          the user information
                                        </span>
                                      </li>
                                      <li className="flex items-start">
                                        <span className="mr-2">3.</span>
                                        <span>
                                          Save the file (make sure to save in
                                          .csv format)
                                        </span>
                                      </li>
                                      <li className="flex items-start">
                                        <span className="mr-2">4.</span>
                                        <span>
                                          Upload the file using the button below
                                        </span>
                                      </li>
                                    </ol>

                                    <div className="pt-2">
                                      <div className="flex items-center gap-2">
                                        <Input
                                          type="file"
                                          accept=".csv"
                                          onChange={(e) =>
                                            handleFileUpload(e, courseIndex)
                                          }
                                          className="max-w-md"
                                        />
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="icon"
                                          onClick={() => setActiveTab('form')}
                                          disabled={!csvImported[courseIndex]}
                                          title={
                                            csvImported[courseIndex]
                                              ? 'View imported data'
                                              : 'Import a CSV file first'
                                          }
                                          className={
                                            !csvImported[courseIndex]
                                              ? 'opacity-50 cursor-not-allowed'
                                              : ''
                                          }
                                        >
                                          <FileUp className="h-4 w-4" />
                                        </Button>
                                      </div>
                                      <p className="text-xs text-gray-500 mt-2">
                                        You can add up to {availableSeats} more
                                        users to this course
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <Alert className="mb-6 border-red-200 bg-red-50 text-yellow-800">
                                  <CheckCircle2 className="h-4 w-4" />
                                  <AlertTitle>All seats filled</AlertTitle>
                                  <AlertDescription>
                                    This course has all {totalSeats} seats
                                    filled. To add more users, you&apos;ll need
                                    to purchase additional seats.
                                  </AlertDescription>
                                </Alert>
                              )}
                            </div>
                          </TabsContent>
                        </Tabs>
                      </AccordionContent>
                    </AccordionItem>
                  )
                )
              })}
          </Accordion>
        </div>

        <div className="bg-gray-50 p-6 flex justify-end border-t">
          <Button
            type="submit"
            disabled={isSubmitting || !hasPendingUsers()}
            className="bg-yellow-400 text-black hover:bg-yellow-500 hover:text-black min-w-32 font-medium"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processing...</span>
              </div>
            ) : (
              'Register Employees'
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
