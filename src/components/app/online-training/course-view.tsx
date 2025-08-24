import { useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../ui/button'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs'
import {
  useCourseDetailViewQuery,
  useCourseviewQuery,
} from '../../../app/services/courses'
import { useEffect, useState } from 'react'
import './style.css'
import { useSelector } from 'react-redux'
import { RootState } from '../../../app/store'
import { secondsToHMS } from '../../utils/helper'
// import { current } from '@reduxjs/toolkit'
// import { Link } from 'react-router-dom'
import { encryptData } from '../../../app/auth.helper'
import { useGetUserQuery } from '../../../app/services/api'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Circle,
  BookOpen,
  GraduationCap,
  Trophy,
  Target,
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '../../ui/card'
import { Badge } from '../../ui/Badge'
import { Progress } from '../../ui/progress'

interface OptimizedLesson {
  lesson_id: number
  lesson_name: string
  is_completed: boolean
}

interface OptimizedModule {
  module_id: number
  module_name: string
  lessons: OptimizedLesson[]
  total_lesson: number
  completed_lesson: number
}
interface CourseProgress {
  completion: number
  status: string
}
interface CourseListProps {
  modules: OptimizedModule[]
  progress: CourseProgress
}
const {
  VITE_PLAYER_URL,
  VITE_PLAYER_SECRET,
  VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER,
} = import.meta.env

function CourseView() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const { value: loginValue } = useSelector((state: RootState) => state.login)
  const [data, setData] = useState<any>(null)

  const { currentData: userProfileData }: any = useGetUserQuery(
    loginValue?.id,
    { refetchOnMountOrArgChange: true }
  )
  const { isLoading: loadingQuery, currentData }: any = useCourseviewQuery(
    `${id}?${new URLSearchParams({
      user_id: loginValue?.id?.toString(),
      user_course_id: searchParams.get('uc')?.toString() as string,
    }).toString()}`,
    {
      refetchOnMountOrArgChange: true,
    }
  )
  const { isFetching, currentData: courseDetails }: any =
    useCourseDetailViewQuery(
      `${id}?${new URLSearchParams({
        user_id: loginValue?.id?.toString(),
        user_course_id: searchParams.get('uc')?.toString() as string,
      }).toString()}`,
      {
        refetchOnMountOrArgChange: true,
      }
    )

  const sessionData = {
    course_id: {
      course_id: data?.courseDetails?.course?.id,
    },
    data: {
      user_id: loginValue?.id,
      username: loginValue?.user_name,
      userId: loginValue?.access_token,
      jwttoken: loginValue?.access_token,
      jwToken: loginValue?.access_token,
      token: loginValue?.access_token,
      jwt_token: loginValue?.access_token,
      userType: userProfileData?.response?.main?.userType,
      firstname: userProfileData?.response?.main?.userType,
    },
  }

  const encryptedString = encryptData(sessionData, VITE_PLAYER_SECRET)

  useEffect(() => {
    setData((prev: any) => ({
      ...prev,
      modules: currentData?.response?.data,
      courseDetails: courseDetails?.response?.data,
    }))
  }, [currentData, courseDetails])
  useEffect(() => {
    // Find all elements with class "fa-file-pdf-o"
    const elements = document.querySelectorAll('.fa-file-pdf-o')

    elements.forEach((el) => {
      el.classList.remove('fa-file-pdf-o')
      el.classList.add('fa-file-pdf')
    })
  }, [])
  return (
    <div className="w-full  rounded-md ">
      <div className="h-full w-full  flex flex-col gap-4 ">
        {!data && loadingQuery && isFetching ? (
          <>
            <div className="relative bg-white rounded-md text-text w-full  px-2 py-4">
              <div className="text-2xl text-center flex flex-col gap-2">
                <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
                Loading...
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="relative bg-white rounded-md text-text w-full  px-2 py-4">
              <div className="grid grid-cols-12 gap-4 my-2 ">
                <div className="col-span-12 md:col-span-4  flex text-center justify-center">
                  <iframe
                    data-src={data?.courseDetails?.course?.banner_video}
                    className="lazyload"
                    width="520"
                    height="200"
                    frameBorder="0"
                    allow="autoplay; fullscreen"
                    loading="lazy"
                    src={data?.courseDetails?.course?.banner_video}
                  ></iframe>
                </div>
                <div className="col-span-8 md:col-span-6 flex flex-col gap-4   justify-center">
                  <div className=" text-2xl">
                    {data?.courseDetails?.course?.name}
                  </div>
                  <div className="text-clamp-2 text-sm">
                    {data?.courseDetails?.course?.short_description}
                  </div>
                  {/*  */}
                  <Link
                    to={
                      VITE_ENABLE_ENCRYPTED_URL_TO_PLAYER === 'true'
                        ? `${VITE_PLAYER_URL}lms/data-ehs?data=${encryptedString}`
                        : `${VITE_PLAYER_URL}lms/player/${data?.courseDetails?.course?.id}`
                    }
                  >
                    <Button className="w-fit text-black">
                      {data?.courseDetails?.timer
                        ? 'Continue To lesson'
                        : 'Start Course'}
                    </Button>
                  </Link>
                </div>
                <div className="col-span-4 md:col-span-2 text-lg  mx-2 items-start pr-4 flex flex-col  text-right ">
                  {/* <span>Time Spend: &nbsp;</span> */}
                  <span className=" font-medium">
                    {secondsToHMS(+data?.courseDetails?.timer)}
                  </span>
                </div>
              </div>

              <br />
              <div className=" px-2">
                <Tabs
                  defaultValue="account"
                  className="w-full bg-transparent relative flex flex-col items-center justify-between my-4 shadow-md"
                >
                  {/* <Carousel className="w-full max-w-sm"> */}

                  <div className="relative w-full flex items-center gap-2  justify-between px-2 md:px-0">
                    <TabsList className="bg-white relative inline-flex md:flex justify-start px-6 overflow-x-scroll scrollcls rounded-none w-full">
                      <TabsTrigger
                        className="bg-transparent rounded-sm px-2 py-1 transition-all duration-200 data-[state=active]:bg-gray-100 data-[state=active]:border data-[state=active]:border-gray-100 data-[state=active]:rounded-sm"
                        value="account"
                      >
                        <i className="fa-solid fa-book"></i> &nbsp; Course
                        Content
                      </TabsTrigger>
                      <TabsTrigger
                        className="bg-transparent  rounded-sm px-2 py-1 transition-all duration-200 data-[state=active]:bg-gray-100 data-[state=active]:border data-[state=active]:border-gray-100 data-[state=active]:rounded-sm"
                        value="search"
                      >
                        <i className="fa-solid fa-paperclip"></i> &nbsp;
                        Resources
                      </TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="account" className="w-full px-6">
                    <CourseList
                      modules={data?.modules}
                      progress={data?.courseDetails}
                    />
                  </TabsContent>
                  <TabsContent value="search" className="w-full px-6">
                    {/* <ResourceList resource={data?.courseDetails?.course && data?.courseDetails?.course?.page} /> */}
                    <div className="flex flex-col gap-4 text-lg font-medium">
                      <div
                        className="resource_tab"
                        dangerouslySetInnerHTML={{
                          __html:
                            data?.courseDetails?.course?.page[0]?.description,
                        }}
                      ></div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
              {/* <CourseContent modules={moduleData} /> */}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
function CourseList({ modules, progress }: CourseListProps) {
  // Simplified progress calculations using the optimized data
  const getTotalProgress = () => {
    const totalLessons = modules?.reduce(
      (acc, module) => acc + module.total_lesson,
      0
    )
    const completedLessons = modules?.reduce(
      (acc, module) => acc + module.completed_lesson,
      0
    )
    return totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0
  }

  const totalProgress = getTotalProgress()
  const totalLessons = modules?.reduce(
    (acc, module) => acc + module.total_lesson,
    0
  )
  const completedLessons = modules?.reduce(
    (acc, module) => acc + module.completed_lesson,
    0
  )

  // Calculate module progress - simplified since we have completed_lesson count
  const calculateModuleProgress = (module: OptimizedModule) => {
    return module.total_lesson > 0
      ? (module.completed_lesson / module.total_lesson) * 100
      : 0
  }

  return (
    <div className="w-full mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
      {/* Header Section - Mobile First */}
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 leading-tight">
              Course Content
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              Track your progress through the course modules
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Badge
              variant="secondary"
              className="text-xs sm:text-sm font-medium text-black px-2 py-1"
            >
              {Math.round(progress?.completion)}% Complete
            </Badge>
            {totalProgress === 100 && (
              <div className="flex items-center gap-1 text-yellow-600">
                <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-xs sm:text-sm font-medium capitalize">
                  {progress?.status}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Stats Cards - Mobile Responsive */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                <div>
                  <p className="text-xs sm:text-sm font-medium text-blue-900">
                    Progress
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-blue-700">
                    {Math.round(progress?.completion)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                <div>
                  <p className="text-xs sm:text-sm font-medium text-green-900">
                    Completed
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-green-700">
                    {completedLessons}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 col-span-2 sm:col-span-1">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
                <div>
                  <p className="text-xs sm:text-sm font-medium text-purple-900">
                    Total Lessons
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-purple-700">
                    {totalLessons}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Overall Progress Bar */}
        {/* <Card className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border-blue-200">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs sm:text-sm font-medium text-gray-700">Overall Progress</span>
              <span className="text-xs sm:text-sm text-gray-600 font-semibold">{Math.round(totalProgress)}%</span>
            </div>
            <Progress indicatorColor='bg-primary' value={totalProgress} className="h-2 sm:h-3" />
            <div className="mt-2 flex justify-between text-xs text-gray-500">
              <span>{completedLessons} completed</span>
              <span>{totalLessons - completedLessons} remaining</span>
            </div>
          </CardContent>
        </Card> */}
      </div>

      {/* Modules List - Mobile First */}
      <div className="space-y-3 sm:space-y-4">
        {modules?.map((module) => {
          const moduleProgress = calculateModuleProgress(module)
          const isModuleComplete =
            module.completed_lesson === module.total_lesson

          return (
            <Card
              key={module.module_id}
              className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-blue-100 border-l-4 border-l-transparent hover:border-l-blue-400 shadow-md"
            >
              <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                  <div className="flex items-start sm:items-center space-x-3">
                    <div
                      className={`p-2 sm:p-3 rounded-full flex-shrink-0 transition-colors duration-200 ${
                        isModuleComplete
                          ? 'bg-green-100 ring-2 ring-green-200'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      <BookOpen
                        className={`h-4 w-4 sm:h-5 sm:w-5 ${isModuleComplete ? 'text-green-600' : 'text-gray-600'}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 leading-tight">
                        {module.module_name}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600 mt-1">
                        {module.completed_lesson} of {module.total_lesson}{' '}
                        lessons completed
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end space-x-3">
                    <Badge
                      variant={isModuleComplete ? 'default' : 'secondary'}
                      className={`text-xs px-2 py-1 ${
                        isModuleComplete
                          ? 'bg-green-100 text-green-800 border-green-200'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {Math.round(moduleProgress)}%
                    </Badge>
                    {isModuleComplete ? (
                      <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-green-500" />
                    ) : (
                      <Circle className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                    )}
                  </div>
                </div>

                {/* Module Progress Bar */}
                <div className="mt-3 sm:mt-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">
                      Module Progress
                    </span>
                    <span className="text-xs text-gray-500 font-medium">
                      {Math.round(moduleProgress)}%
                    </span>
                  </div>
                  <Progress
                    indicatorColor="bg-primary"
                    value={moduleProgress}
                    className="h-1.5 sm:h-2"
                  />
                </div>
              </CardHeader>

              <CardContent className="pt-0 p-3 sm:p-6 sm:pt-0">
                <div className="space-y-2 sm:space-y-3">
                  {module?.lessons?.map((lesson) => (
                    <div
                      key={lesson.lesson_id}
                      className={`flex items-center space-x-3 p-2.5 sm:p-3 rounded-lg transition-all duration-200 cursor-pointer ${
                        lesson.is_completed
                          ? 'bg-green-50 border border-green-200 hover:bg-green-100'
                          : 'bg-gray-50 hover:bg-gray-100 border border-transparent hover:border-gray-200'
                      }`}
                    >
                      <div className="flex-shrink-0">
                        {lesson.is_completed ? (
                          <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
                        ) : (
                          <Circle className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-xs sm:text-sm font-medium leading-tight ${
                            lesson.is_completed
                              ? 'text-green-900'
                              : 'text-gray-900'
                          }`}
                        >
                          {lesson.lesson_name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}

        {/* Final Examination Card - Mobile Optimized */}
        <Card className="border-2 border-dashed border-purple-300 bg-gradient-to-br from-purple-50 via-pink-50 to-purple-100 hover:shadow-lg transition-all duration-300">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4">
              <div className="p-3 sm:p-4 bg-purple-100 rounded-full ring-2 ring-purple-200">
                <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
              </div>
              <div className="text-center sm:text-left">
                <h3 className="text-lg sm:text-xl font-bold text-purple-900 mb-1">
                  Final Examination
                </h3>
                <p className="text-xs sm:text-sm text-purple-700 font-medium">
                  Complete all modules to unlock the final exam
                </p>
              </div>
            </div>

            {totalProgress === 100 && (
              <div className="mt-4 p-3 bg-green-100 rounded-lg border border-green-200">
                <div className="flex items-center justify-center gap-2 text-green-800">
                  <Trophy className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    Ready to take your final exam!
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default CourseView
