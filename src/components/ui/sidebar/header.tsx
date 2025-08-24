import { Button } from '../button'
import { ChevronDown, LogOut, Shield, User } from 'lucide-react'
// import { router } from '~/server/trpc';

import { Link } from 'react-router-dom'
import { RootState } from '../../../app/store'
import { useAppSelector } from '../../../app/hooks'
import { useToast } from '../use-toast'
import {
  useGetUserQuery,
  useGetWorkerProfileQuery,
  useSetLogoutMutation,
} from '../../../app/services/api'
import { useState } from 'react'
import { LoginState } from '../../../app/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '../avatar'
import { Badge } from '../Badge'
// import { LoadingDialog } from '~/components/common/modal/loadingModal';
// const { VITE_HAZWOPER_URL } = import.meta.env

function Header() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  return (
    <div className="sticky top-0 flex justify-between sm:flex-row z-40 sm:items-center bg-secondary border-b border-input py-1 xs:px-4 md:px-10 shadow-sm bg-white items-center">
      <div className="z-50 items-center sm:items-start h-10 sm:h-8  relative capitalize w-full">
        {/* Conditionally render DrawerFunction */}
        {/* Render the icon button */}
        <div className="flex text-lg font-medium">
          <h2 className="flex items-center xs:text-lg md:text-xl xs:pt-2 md:pt-0">
            My Training
          </h2>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <DropdownMenuDemo loginValue={loginValue} />
      </div>
    </div>
  )
}

export default Header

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
        },
      }).then(() => {
        localStorage.removeItem('app-login-session')
        window.location.href = `${VITE_HAZWOPER_URL}login`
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
  // const userRole =
  //   currentData?.response?.main?.role_name || loginValue?.role || 'User'
  const userRole =
    currentData?.response?.main?.role_name?.toLowerCase() !== 'ehs student'
      ? currentData?.response?.main?.role_name
      : loginValue?.role?.toLowerCase() === 'admin'
        ? 'Admin'
        : loginValue?.role?.toLowerCase() === 'customer'
          ? 'Admin'
          : loginValue?.role?.toLowerCase() === 'student'
            ? 'Employee'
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
                <AvatarFallback className=" text-black text-base font-semibold">
                  {getInitials()}
                </AvatarFallback>
              )}
            </Avatar>
          </Button>
          <div className="hidden max-w-[120px] flex-col items-start text-left md:flex">
            <span className="truncate text-sm font-medium">{`${currentData?.response?.main?.first_name} ${currentData?.response?.main?.last_name}`}</span>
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

        <DropdownMenuGroup className="">
          <DropdownMenuItem
            asChild
            className="cursor-pointer  transition-colors p-3"
          >
            <Link to={`/users/edit/${loginValue?.id}`}>
              <User className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>My Account</span>
              {/* <DropdownMenuShortcut>⇧⌘A</DropdownMenuShortcut> */}
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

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
