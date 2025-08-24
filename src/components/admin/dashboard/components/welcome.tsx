import {
  Edit,
  MessageSquare,
  FileText,
  Info,
  Tag,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react'
import React, { useEffect, useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../../../ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '../../../ui/avatar'
import { ScrollArea } from '../../../ui/scroll-area'
import { useAppSelector } from '../../../../app/hooks'
import { RootState } from '../../../../app/store'
import { useDashboardAnnouncementsQuery } from '../../../../app/services/dashboard'
import { useNavigate } from 'react-router-dom'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import {
  useGetUserQuery,
  useGetWorkerProfileQuery,
} from '../../../../app/services/api'
import { GrAnnounce } from 'react-icons/gr'
import DOMPurify from 'dompurify'
// import { EditUserSheet } from '../../users/user-edit'
// import { CourseListStateProvider } from '../../online-training/components/state-management/online-training-state-context'
// import { ProfileStateProvider } from '../../users/state-context/profile-state-context'

// Type for announcement data
type Announcement = {
  id: number
  icon: string
  message: string
  highlight?: boolean
  mark_as_read: boolean
  created_at: string
  company_id: number | null
  created_by: number | null
}

export default function WelcomeScreen() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const navigate = useNavigate()

  // API
  const { currentData } = useDashboardAnnouncementsQuery(loginValue?.id || 0)

  const announcementsData = React.useMemo(() => {
    return Array.isArray(currentData?.response) ? currentData?.response : []
  }, [currentData?.response])

  // User image
  const { currentData: userData }: any = location.pathname.includes(
    'admin/user/'
  )
    ? useGetUserQuery(loginValue?.id, { refetchOnMountOrArgChange: true })
    : useGetWorkerProfileQuery(loginValue?.id, {
        refetchOnMountOrArgChange: true,
      })

  const { VITE_CLOUD_FRONT_URL } = import.meta.env
  // Slider state
  const [currentSlide, setCurrentSlide] = useState(0)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)
  const sliderRef = useRef<HTMLDivElement>(null)

  // Auto-advance slides every 3 seconds
  useEffect(() => {
    if (announcementsData.length <= 1) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % announcementsData.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [announcementsData.length])

  // Handle touch events for swiping
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current

    // Minimum swipe distance (in pixels)
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swipe left - next slide
        setCurrentSlide((prev) => (prev + 1) % announcementsData.length)
      } else {
        // Swipe right - previous slide
        setCurrentSlide(
          (prev) =>
            (prev - 1 + announcementsData.length) % announcementsData.length
        )
      }
    }
  }

  // Navigate to previous slide
  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + announcementsData.length) % announcementsData.length
    )
  }

  // Navigate to next slide
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % announcementsData.length)
  }

  // Function to render the appropriate icon
  const renderIcon = (iconType: string) => {
    // Check if it's a Font Awesome icon
    if (iconType.startsWith('fa-')) {
      // For future Font Awesome icons
      return <i className={iconType}></i>
    }

    // Otherwise use Lucide icons
    switch (iconType) {
      case 'file':
        return <FileText className="h-4 w-4 text-blue-500 mr-2 flex-shrink-0" />
      case 'info':
        return <Info className="h-4 w-4 text-blue-500 mr-2 flex-shrink-0" />
      case 'tag':
        return <Tag className="h-4 w-4 text-blue-500 mr-2 flex-shrink-0" />
      default:
        return <Info className="h-4 w-4 text-blue-500 mr-2 flex-shrink-0" />
    }
  }

  // Function to safely render HTML content
  const renderHTML = (html: string) => {
    const sanitizedHTML = DOMPurify.sanitize(html)
    return <div dangerouslySetInnerHTML={{ __html: sanitizedHTML }} />
  }

  const getInitials = () => {
    if (!loginValue.full_name) return 'U'
    const nameParts = loginValue.full_name.split(' ')
    if (nameParts.length >= 2) {
      return `${nameParts[0].charAt(0)}${nameParts[1].charAt(0)}`.toUpperCase()
    }
    return loginValue.full_name.charAt(0).toUpperCase()
  }
  console.log({ userData })
  return (
    <div className="w-full mx-auto px-3 py-3 animate__animated animate__fadeInLeft">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-4">
        {/* Welcome Section - Narrower */}
        <Card
          className=" bg-white shadow-lg rounded-lg flex flex-col h-44 py-2"
          data-tour="welcome-profile"
        >
          <CardHeader className="pt-2 pb-2 px-4 flex-grow">
            <div className="flex justify-between items-center">
              <div className="flex justify-between items-center w-full">
                <h1 className="text-lg font-medium text-blue-500 italic">
                  Welcome back!
                </h1>

                <button
                  className="text-gray-400 hover:text-gray-600"
                  onClick={() =>
                    navigate(
                      `${
                        loginValue?.role?.toLowerCase() === 'admin' ||
                        loginValue?.role?.toLowerCase() === 'customer' ||
                        loginValue?.role?.toLowerCase() === 'super admin' ||
                        loginValue?.role?.toLowerCase() === 'admin-basic'
                          ? `/admin/users/edit/${loginValue.id}`
                          : `/users/edit/${loginValue.id}`
                      }`
                    )
                  }
                >
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        {/* <CourseListStateProvider>
                          <ProfileStateProvider>
                            <EditUserSheet userId={loginValue?.id}>
                            </EditUserSheet>
                            </ProfileStateProvider>
                            </CourseListStateProvider> */}
                        <Edit size={25} />
                      </TooltipTrigger>
                      <TooltipContent className="">
                        <p>Edit Profile</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </button>
              </div>
            </div>
            <div className="flex items-center pt-1 md:pt-2 pb-1">
              <Avatar className="md:h-14 md:w-14 h-12 w-12 bg-slate-200">
                <AvatarImage
                  src={
                    userData?.response?.main?.picture?.includes('https')
                      ? userData?.response?.main?.picture
                      : `${VITE_CLOUD_FRONT_URL}/${userData?.response?.main?.picture}`
                  }
                  alt="User"
                  className="object-cover"
                />
                <AvatarFallback className="bg-slate-200 text-slate-500 text-xl">
                  {
                    getInitials()
                    // loginValue.full_name[0]?.charAt(0)
                    // loginValue.full_name[1]?.charAt(0)
                  }
                </AvatarFallback>
              </Avatar>
              <div className="ml-3">
                <h2 className="md:text-xl text-lg font-medium text-wrap min-w-28 truncate whitespace-nowrap overflow-hidden ">
                  {`${userData?.response?.main?.first_name} ${userData?.response?.main?.last_name}`}
                </h2>
                <p className="text-sm text-muted-foreground capitalize">
                  {userData?.response?.main?.role_name?.toLowerCase() !==
                  'ehs student'
                    ? userData?.response?.main?.role_name
                    : loginValue?.role?.toLowerCase() === 'admin'
                      ? 'Admin'
                      : loginValue?.role?.toLowerCase() === 'customer'
                        ? 'Admin'
                        : loginValue?.role?.toLowerCase() === 'student'
                          ? 'employee'
                          : loginValue?.role?.toLowerCase()}{' '}
                  {userData?.response?.main?.user_company_name &&
                    `- ${userData?.response?.main?.user_company_name}`}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0 mt-auto !pb-2">
            <p className="text-xs text-muted-foreground bg-yellow-100 p-1 rounded-md">
              Check out the latest updates just for you.
            </p>
          </CardContent>
        </Card>
        {/* Mobile Announcements Slider - Only visible on mobile */}
        {announcementsData.length > 0 && (
          <div className="md:hidden w-full  bg-blue-50 rounded-lg shadow-md overflow-hidden">
            <div className="flex items-center justify-between py-1 px-2 bg-blue-100">
              <div className="flex items-center">
                <MessageSquare className="h-4 w-4 text-blue-500 mr-2" />
                <span className="text-xs font-bold text-blue-500">
                  Announcements
                </span>
              </div>
              <div className="flex items-center space-x-1">
                {announcementsData.map((_: any, index: number) => (
                  <div
                    key={index}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === currentSlide
                        ? 'w-4 bg-blue-500'
                        : 'w-1.5 bg-blue-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div
              ref={sliderRef}
              className="relative overflow-hidden"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="flex transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(-${currentSlide * 100}%)` }}
              >
                {announcementsData.map((announcement: any) => (
                  <div
                    key={announcement.id}
                    className="w-full flex-shrink-0 p-3"
                  >
                    <div
                      className={`flex items-center p-2 rounded-md ${announcement.highlight ? 'bg-blue-100' : 'bg-blue-50'}`}
                    >
                      {renderIcon(announcement.icon)}
                      <div className="text-sm">
                        {renderHTML(announcement.message)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation buttons */}
              {announcementsData.length > 1 && (
                <>
                  <button
                    onClick={prevSlide}
                    className="absolute left-1 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 shadow-sm"
                    aria-label="Previous announcement"
                  >
                    <ChevronLeft className="h-4 w-4 text-blue-500" />
                  </button>
                  <button
                    onClick={nextSlide}
                    className="absolute right-1 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 shadow-sm"
                    aria-label="Next announcement"
                  >
                    <ChevronRight className="h-4 w-4 text-blue-500" />
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Announcements Section - Only visible on desktop */}
        <Card className="hidden md:block bg-white shadow-lg rounded-lg">
          <CardHeader className="py-2 px-3 flex flex-row items-center bg-blue-50">
            {/* <MessageSquare className="h-4 w-4 text-blue-500 mr-2" /> */}
            <GrAnnounce className="h-5 w-5 text-blue-500 mt-2 me-2" />
            <CardTitle className="text-sm font-bold text-blue-500">
              Announcements
            </CardTitle>
          </CardHeader>
          <ScrollArea className="h-[120px]">
            <div className="p-2 space-y-2">
              {announcementsData.map((announcement: Announcement) => (
                <div
                  key={announcement.id}
                  className={`flex items-center px-1.5 py-1 ${announcement.highlight ? 'bg-blue-100' : 'bg-blue-50'} rounded-md`}
                >
                  {renderIcon(announcement.icon)}
                  <p className="text-sm">{renderHTML(announcement.message)}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </Card>
      </div>
    </div>
  )
}
