import { Button } from '../button'
import SideLogoImage from '../../../assets/haz_logo.webp'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetOverlay,
  SheetTrigger,
} from '../sheet'
import { ChevronDown, LogOut, User } from 'lucide-react'
// import { router } from '~/server/trpc';
import Content from './content'
// import { Separator } from '../separator'
// import SecondaryContent from './seconadary-content'
import { useToast } from '../use-toast'
import {
  useGetUserQuery,
  useGetWorkerProfileQuery,
  useSetLogoutMutation,
} from '../../../app/services/api'
import { useState } from 'react'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
// import { AdminRightsRole } from '../../../assets/constant/constant'
import { LoginState } from '../../../app/types'
import SearchableDropdown from '../../common/global-header/searchable-dropdown'
import FooterContent from './footer-content'
// import { clearHiddenActions } from '../../admin/dashboard/components/need-action-storage'
// const { VITE_HAZWOPER_URL } = import.meta.env
import {
  DropdownMenu,
  DropdownMenuContent,
  // DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '../avatar'
import { Shield } from 'lucide-react'
import { Badge } from '../Badge'
import { useTour } from '../../admin/dashboard/state-mangement/tour-button'
// import { EditUserSheet } from '../../admin/users/user-edit'
// import { CourseListStateProvider } from '../../admin/online-training/components/state-management/online-training-state-context'
// import { ProfileStateProvider } from '../../admin/users/state-context/profile-state-context'
import { Link } from 'react-router-dom'
// import { LoadingDialog } from '~/components/common/modal/loadingModal';

function AdminHeader() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  // const routes =
  //   props?.path === '/' || props?.path === '/admin'
  //     ? []
  //     : props?.path.replace('/admin', '').split('/')
  const { setTourRunning, setStepIndex } = useTour()
  return (
    <div className="sticky top-0 flex  sm:flex-row z-40 items-center bg-secondary border-b border-input justify-between py-1 px-4 shadow-sm h-16 bg-white">
      <div className="z-50    h-16  relative  justify-center items-center  capitalize flex  ">
        {/* Conditionally render DrawerFunction */}
        <div className="xl:hidden w-10">
          <DrawerFunction />
        </div>
        <div className="md:pl-6 flex flex-col justify-center">
          <div className="flex text-lg font-medium">
            <span className="flex items-center text-nowrap xs:hidden md:block">
              Admin Dashboard
              {/* <span className="text-blue-500 ml-1 w-[200px]">
                {loginValue.full_name}
              </span> */}
            </span>
          </div>
          {/* <div className="text-left text-xs flex">
            <div>
              {routes?.length > 1 && (
                <Link to={'/'} className=" text-blue-400">
                  Dashboard
                </Link>
              )}
            </div>
          </div> */}
        </div>
      </div>
      <div className="flex justify-end items-center gap-2">
        <Button
          onClick={() => {
            setStepIndex(0) // reset to start
            setTourRunning(false) // force restart
            setTimeout(() => setTourRunning(true), 100) // restart after resetting
          }}
          className="bg-blue-500 text-nowrap"
          id="startTour"
        >
          Start Tour
        </Button>
        <div className="hidden md:block w-[400px]">
          <SearchableDropdown />
        </div>

        <DropdownMenuDemo loginValue={loginValue} />
      </div>
    </div>
  )
}

export default AdminHeader

interface DropdownMenuDemoProps {
  loginValue: LoginState
}
export function DropdownMenuDemo({ loginValue }: DropdownMenuDemoProps) {
  const VITE_CLOUD_FRONT_URL = import.meta.env.VITE_CLOUD_FRONT_URL
  const VITE_HAZWOPER_URL = import.meta.env.VITE_HAZWOPER_URL || '/'

  const isUserAdminPage = location.pathname.includes('admin/user/')

  const { data: currentData }: any = isUserAdminPage
    ? useGetUserQuery(loginValue?.id, { refetchOnMountOrArgChange: true })
    : useGetWorkerProfileQuery(loginValue?.id, {
        refetchOnMountOrArgChange: true,
      })

  const [isOpen, setIsOpen] = useState(false)
  const [setLogout] = useSetLogoutMutation()
  const { toast } = useToast()

  async function handleLogout() {
    try {
      await setLogout({})
      await fetch(`${import.meta.env.VITE_ADD_CART_API_URL}logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Authorization: `Bearer ${loginValue?.access_token}`,
        },
        body: null,
      }).then(() => {
        localStorage.removeItem('app-login-session')
        window.location.href = `${VITE_HAZWOPER_URL}login?redirect_url=${loginValue.session_id}`
      })
      // localStorage.removeItem('app-login-session')
      // window.location.href = `${VITE_HAZWOPER_URL}login`
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Logout Failed',
        description:
          error?.message ?? 'Something went wrong while logging out.',
      })
    }
  }

  const userImage = currentData?.response?.main?.picture
    ? currentData?.response?.main?.picture.includes('https')
      ? currentData?.response?.main?.picture
      : `${VITE_CLOUD_FRONT_URL}/${currentData.response.main.picture}`
    : null

  const userName =
    currentData?.response?.main?.full_name || loginValue?.full_name || 'User'
  const userEmail =
    currentData?.response?.main?.email || loginValue?.email || ''
  const userRole =
    currentData?.response?.main?.role_name?.toLowerCase() !== 'ehs student'
      ? currentData?.response?.main?.role_name
      : loginValue?.role?.toLowerCase() === 'admin'
        ? 'Admin'
        : loginValue?.role?.toLowerCase() === 'customer'
          ? 'Admin'
          : loginValue?.role?.toLowerCase() === 'student'
            ? 'employee'
            : loginValue?.role?.toLowerCase()
  // Get user initials for avatar fallback
  const getInitials = () => {
    if (!userName) return 'U'
    const nameParts = userName.split(' ')
    if (nameParts.length >= 2) {
      return `${nameParts[0].charAt(0)}${nameParts[1].charAt(0)}`.toUpperCase()
    }
    return userName.charAt(0).toUpperCase()
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <div
          aria-label="User menu"
          className="flex items-center gap-2 cursor-pointer"
        >
          <Button
            variant="ghost"
            className="relative h-12 w-12 rounded-full p-0 overflow-hidden border-2 border-muted hover:border-primary/20 hover:bg-primary/5 transition-all duration-200"
          >
            <Avatar className="h-full w-full">
              {userImage ? (
                <AvatarImage
                  src={userImage}
                  alt={userName}
                  className="object-cover"
                />
              ) : (
                <AvatarFallback className="text-base font-semibold text-black">
                  {getInitials()}
                </AvatarFallback>
              )}
            </Avatar>
          </Button>
          <div className="hidden max-w-[120px] flex-col items-start text-left md:flex truncate whitespace-nowrap overflow-hidden">
            <span className="truncate text-sm font-medium line-clamp-1">{`${currentData?.response?.main?.first_name} ${currentData?.response?.main?.last_name}`}</span>
            <span className="truncate text-xs text-gray-500">{userRole}</span>
          </div>
          <ChevronDown className="hidden h-4 w-4 text-gray-500 md:block" />
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-64 p-0 mr-2 animate-in zoom-in-90 fade-in-50 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2"
        align="end"
        sideOffset={8}
        forceMount
      >
        <div className="flex items-center gap-4 p-2 border-b border-border/40">
          <Avatar className="h-12 w-12 border-2 border-muted">
            {userImage ? (
              <AvatarImage
                src={userImage}
                alt={userName}
                className="object-cover"
              />
            ) : (
              <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                {getInitials()}
              </AvatarFallback>
            )}
          </Avatar>

          <div className="space-y-1">
            <h4 className="text-sm font-medium leading-none">{userName}</h4>
            <p className="text-xs text-muted-foreground">{userEmail}</p>
            <Badge variant="outline" className="mt-1 bg-primary/5 px-2 py-0">
              <Shield className="mr-1 h-3 w-3 text-black" />
              {userRole}
            </Badge>
          </div>
        </div>

        {/* <DropdownMenuGroup className="">
          <DropdownMenuItem
            asChild
            className="cursor-pointer  transition-colors p-3"
          >
            <Link to={`/admin/users/edit/${loginValue?.id}`}>
              <User className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>My Account</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup> */}
        {/* <DropdownMenuGroup>
          <CourseListStateProvider>
            <ProfileStateProvider>
              <EditUserSheet userId={loginValue?.id}>
                <DropdownMenuItem
                  className="cursor-pointer transition-colors p-3"
                  onSelect={(e) => e.preventDefault()}
                >
                  <User className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>My Account</span>
                </DropdownMenuItem>
              </Edit>
            </ProfileStateProvider>
          </CourseListStateProvider>
        </DropdownMenuGroup> */}
        <DropdownMenuItem
          className="cursor-pointer transition-colors p-3"
          onSelect={(e) => e.preventDefault()}
        >
          <Link
            to={`/admin/users/edit/${loginValue?.id}`}
            className="flex items-center"
          >
            <User className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>My Account</span>

            {/* <DropdownMenuShortcut>⇧⌘A</DropdownMenuShortcut> */}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <div className="">
          <DropdownMenuItem
            onClick={handleLogout}
            className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 transition-colors p-3"
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
            {/* <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut> */}
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DrawerFunction() {
  return (
    <Sheet>
      <SheetOverlay />
      <SheetTrigger className="flex h-14 w-14 items-center p-3 border-none hover:bg-transparent hover:text-primary align-middle justify-between cursor-pointer">
        {/* <i className="fa-solid fa-angles-right"></i> */}
        <i className="fa-solid fa-bars"></i>
      </SheetTrigger>
      <SheetContent className="w-72 border-border" side={'left'}>
        <SheetHeader className="relative">
          <img
            src={SideLogoImage}
            alt="Logoimage"
            className="h-9 w-full object-contain absolute right-0"
          />
        </SheetHeader>
        <div className="pt-10 h-full overflow-y-scroll scroll-hide">
          <Content drawer={true} />
          {/* <Separator className=" px-2 mx-auto w-3/4" /> */}
          <hr />
          <FooterContent drawer={true} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
