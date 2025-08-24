import { useMemo, useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import {
  useOrderSwapUserMutation,
  useOrderViewQuery,
} from '../../../../app/services/orders'
import { toast } from '../../../ui/use-toast'
// import { useForm } from 'react-hook-form'
import { Card, CardContent, CardFooter } from '../../../ui/card'
import { Separator } from '../../../ui/separator'
import { Button } from '../../../ui/button'
import { useAppSelector } from '../../../../app/hooks'
import type { RootState } from '../../../../app/store'
import { useFindAllWorkersQuery } from '../../../../app/services/api'
import { Input } from '../../../ui/input'
import { Progress } from '../../../ui/progress'
import { Checkbox } from '../../../ui/checkbox'

export const SwapUserForm = () => {
  const { id } = useParams()
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedUser, setSelectedUser] = useState<{
    courseId: number
    courseName: string
    userIndex: number
  } | null>(null)
  const [selectedWorker, setSelectedWorker] = useState<number | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchParams] = useSearchParams()
  const preselectedUserId = searchParams.get('userId')
  const [orderSwapUser] = useOrderSwapUserMutation()

  const { currentData, refetch }: any = useOrderViewQuery(id, {
    refetchOnMountOrArgChange: true,
  })

  const initialFilters = {
    page: 0,
    start: 0,
    rows: 1000,
    search: '',
  }

  const { currentData: workerListing } = useFindAllWorkersQuery(
    {
      ...initialFilters,
      userId: Number(loginValue?.id),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const workerList = useMemo(() => {
    return workerListing?.response?.result || []
  }, [workerListing?.response?.result])

  // const filteredWorkers = useMemo(() => {
  //   if (!searchTerm) return workerList
  //   return workerList.filter(
  //     (worker: any) =>
  //       worker.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //       worker.email?.toLowerCase().includes(searchTerm.toLowerCase())
  //   )
  // }, [workerList, searchTerm])

  // Group users by course_id
  const usersByCourse = useMemo(() => {
    if (!currentData?.response?.userData) return {}

    const grouped: Record<number, any[]> = {}

    currentData.response.userData.forEach((user: any) => {
      if (!grouped[user.course_id]) {
        grouped[user.course_id] = []
      }
      grouped[user.course_id].push(user)
    })

    return grouped
  }, [currentData?.response?.userData])

  const filteredWorkers = useMemo(() => {
    if (!workerList) return []

    // Get all user_ids from usersByCourse
    const userIdsInUsersByCourse = new Set(
      Object.values(usersByCourse)
        .flat()
        .map((user: any) => user.user_id)
    )

    // Filter logic with search and exclusion
    return workerList.filter((worker: any) => {
      const isMatch =
        worker.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        worker.email?.toLowerCase().includes(searchTerm.toLowerCase())

      const isInUsersByCourse = userIdsInUsersByCourse.has(worker.user_id)

      return isMatch && !isInUsersByCourse
    })
  }, [workerList, searchTerm, usersByCourse])
  // Get course details by course_id
  const getCourseDetails = (courseId: number) => {
    return currentData?.response?.orders.find(
      (order: any) => order.course_id === courseId
    )
  }
  // Get available courses
  const availableCourses = useMemo(() => {
    if (!currentData?.response?.orders) return []
    return currentData.response.orders.map((order: any) => ({
      id: order.course_id,
      name: order.course_name,
    }))
  }, [currentData?.response?.orders])

  const handleCheckboxChange = (
    courseId: number,
    courseName: string,
    index: number
  ) => {
    if (
      selectedUser?.courseId === courseId &&
      selectedUser?.userIndex === index
    ) {
      setSelectedUser(null)
    } else {
      setSelectedUser({ courseId, courseName, userIndex: index })
    }
    setSelectedWorker(null)
  }

  const handleWorkerSelect = (userId: number) => {
    setSelectedWorker(userId)
  }

  const handleCancel = () => {
    setSelectedUser(null)
    setSelectedWorker(null)
    setSearchTerm('')
  }

  const handleConfirmSwap = async () => {
    if (!selectedUser || !selectedWorker) {
      toast({
        variant: 'destructive',
        title: 'Please select a user and replacement worker',
      })
      return
    }

    try {
      setIsSubmitting(true)

      // Get the selected user data
      const selectedUserData =
        usersByCourse[selectedUser.courseId][selectedUser.userIndex]

      // Get the selected worker data
      const worker = workerList.find((w: any) => w.user_id === selectedWorker)

      // Get the course details
      const courseDetails = getCourseDetails(selectedUser.courseId)

      if (!worker || !selectedUserData || !courseDetails) {
        throw new Error('Selected user, worker, or course not found')
      }

      // Split the full name to get first and last name
      const nameParts = worker.full_name.split(' ')
      const firstName = nameParts[0]
      const lastName = nameParts.slice(1).join(' ')

      await orderSwapUser({
        user_id: worker?.user_id,
        order_id: courseDetails.order_id,
        course_id: selectedUser.courseId, // Use course_name instead of course_id
        old_user_id: selectedUserData.user_id,
        first_name: firstName,
        last_name: lastName,
        email: worker.email || '',
        requesting_user: +loginValue?.id,
      }).unwrap()

      toast({
        variant: 'success',
        title: 'User swapped successfully.',
      })

      await refetch()
      setSelectedUser(null)
      setSelectedWorker(null)
      setSearchTerm('')
    } catch (e: any) {
      console.log({ e })
      toast({
        variant: 'destructive',
        title:
          e?.data?.response?.message ??
          'An unexpected error occurred. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (preselectedUserId && currentData?.response?.userData) {
      // Find the user with the preselected ID
      const userData = currentData.response.userData.find(
        (user: any) => user.user_id.toString() === preselectedUserId
      )

      if (userData) {
        // Get course details
        const courseDetails = getCourseDetails(userData.course_id)

        if (courseDetails) {
          // Find the index of the user within their course group
          const courseUsers = usersByCourse[userData.course_id] || []
          const userIndex = courseUsers.findIndex(
            (user: any) => user.user_id.toString() === preselectedUserId
          )

          if (userIndex !== -1) {
            setSelectedUser({
              courseId: userData.course_id,
              courseName: courseDetails.course_name,
              userIndex: userIndex,
            })
          }
        }
      }
    }
  }, [preselectedUserId, currentData?.response?.userData, usersByCourse])

  if (!currentData?.response?.orders || availableCourses.length === 0) {
    return <div className="p-4">Loading order data...</div>
  }

  return (
    <Card className="w-full bg-white">
      <CardContent className="pt-6">
        <h1 className="font-bold text-2xl mt-1">Swap User</h1>
        <p className="text-gray-500 mt-1">
          Select a participant to swap from any course in this order
        </p>

        <Separator className="mb-6 mt-4 h-0.5" />

        <div className="space-y-8">
          <div>
            <h2 className="text-lg font-semibold mb-2">
              Step 1: Select the participant you want to swap
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              You can swap any of the following participants from their
              respective courses
            </p>

            {availableCourses.map((course: any) => (
              <div key={course.id} className="mb-6">
                <div className="bg-gray-100 p-3 rounded-t-md border border-b-0 font-medium">
                  {course.name}
                </div>
                <div className="overflow-auto w-full rounded-b-md border">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3 text-left font-medium text-gray-600">
                          S. No
                        </th>
                        <th className="p-3 text-left font-medium text-gray-600">
                          Name
                        </th>
                        <th className="p-3 text-left font-medium text-gray-600">
                          Email
                        </th>
                        <th className="p-3 text-left font-medium text-gray-600">
                          Progress
                        </th>
                        <th className="p-3 text-left font-medium text-gray-600">
                          Select
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {(usersByCourse[course.id] || []).map(
                        (user: any, index: number) => (
                          <tr key={index} className="border-t">
                            <td className="p-3">{index + 1}</td>
                            <td className="p-3">{`${user.first_name} ${user.last_name}`}</td>
                            <td className="p-3">{user.email}</td>
                            <td className="p-3 text-center">
                              <span className="text-xs font-medium mt-1 inline-block">
                                {user.completion || 0}%
                              </span>
                              <Progress
                                indicatorColor="bg-primary"
                                value={user.completion || 0}
                                className="h-4"
                              />
                            </td>
                            <td className="p-3">
                              <Checkbox
                                checked={
                                  selectedUser?.courseId === course.id &&
                                  selectedUser?.userIndex === index
                                }
                                onCheckedChange={() =>
                                  handleCheckboxChange(
                                    course.id,
                                    course.name,
                                    index
                                  )
                                }
                                className="h-5 w-5"
                              />
                            </td>
                          </tr>
                        )
                      )}
                      {(!usersByCourse[course.id] ||
                        usersByCourse[course.id].length === 0) && (
                        <tr>
                          <td
                            colSpan={5}
                            className="p-4 text-center text-gray-500"
                          >
                            No users found for this course
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {selectedUser && (
            <div>
              <h2 className="text-lg font-semibold mb-2">
                Step 2: Add the replacement participant
              </h2>

              {selectedUser && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <p className="text-sm">
                    <span className="font-medium">Selected Course:</span>{' '}
                    {selectedUser.courseName}
                  </p>
                  <p className="text-sm mt-1">
                    <span className="font-medium">Selected User:</span>{' '}
                    {
                      usersByCourse[selectedUser.courseId][
                        selectedUser.userIndex
                      ].full_name
                    }
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Input
                    placeholder="Search employee by name or email"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />

                  <div className="mt-2 max-h-60 overflow-auto border rounded-md">
                    {filteredWorkers.length > 0 ? (
                      <ul className="divide-y">
                        {filteredWorkers.map((worker: any) => (
                          <li
                            key={worker.user_id}
                            className={`p-2 cursor-pointer hover:bg-gray-100 ${selectedWorker === worker.user_id ? 'bg-blue-50' : ''}`}
                            onClick={() => handleWorkerSelect(worker.user_id)}
                          >
                            <div>{worker.full_name}</div>
                            <div className="text-xs text-gray-500">
                              {worker.email}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="p-2 text-gray-500">No workers found</p>
                    )}
                  </div>
                </div>

                {selectedWorker && (
                  <div className="border rounded-md p-4">
                    <p className="font-medium">
                      {workerList.find((w: any) => w.user_id === selectedWorker)
                        ?.full_name || ''}
                    </p>
                    <p className="text-gray-500 text-sm mt-1">
                      {workerList.find((w: any) => w.user_id === selectedWorker)
                        ?.email || 'No email available'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex justify-end gap-2 pt-4 pb-6">
        <Button
          variant="outline"
          onClick={handleCancel}
          disabled={!selectedUser}
        >
          Cancel
        </Button>
        <Button
          onClick={handleConfirmSwap}
          disabled={!selectedUser || !selectedWorker || isSubmitting}
          className="bg-teal-500 hover:bg-teal-600"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <span className="animate-spin">⟳</span>
              Processing...
            </div>
          ) : (
            'Confirm Swap'
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
