import * as Collapsible from '@radix-ui/react-collapsible'
import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../tooltip'
import { RootState } from '../../../app/store'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from '../use-toast'
import { useSetLogoutMutation } from '../../../app/services/api'
import { clearHiddenActions } from '../../admin/dashboard/components/need-action-storage'

import { useAppSelector } from '../../../app/hooks'

import { toggleSidebar } from '../../../app/reducers/admin_layout'
import { FaAnglesRight } from 'react-icons/fa6'
// import { toggleSidebar } from '../../../path/to/layoutSlice' // Replace with your actual path to layout slice

const { VITE_HAZWOPER_URL } = import.meta.env
type ContentType = {
  drawer?: boolean
}
export default function FooterContent({ drawer }: ContentType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { isSidebarOpen } = useSelector((state: RootState) => state.layout)
  const dispatch = useDispatch()
  const [open, setOpen] = React.useState<string | null>('/admin/dashboard')
  const [childActive, setChildActive] =
    React.useState<string>('/admin/dashboard')
  const location = useLocation()
  const navigate = useNavigate()
  const [setLogout] = useSetLogoutMutation()
  function handleCollapse(key: string, item: any) {
    if (!item.child) {
      setChildActive(item.key)
    }
    if (open && key === open) {
      setOpen(null)
      return
    }
    setOpen(key)
  }
  function handleClickChild(key: string) {
    setChildActive(key)
  }
  useEffect(() => {
    const setOpenQuery = location?.pathname?.split('/')
    let joinedQuery

    if (setOpenQuery && setOpenQuery.length > 3) {
      // Remove the last element
      setOpenQuery.pop()
      joinedQuery = setOpenQuery.join('/')
    } else {
      // Perform normal join
      joinedQuery = setOpenQuery?.join('/')
    }
    setOpen(joinedQuery)
    setChildActive(location?.pathname)
  }, [location?.pathname])
  function routeHandler(item: { key: string; child: number | undefined }) {
    if (item.key === '/admin/logout') {
      handleLogout()
    } else if (item.key === '/admin/collapse-sidebar') {
      handleCollapseSidebar()
    } else if (!item?.child) {
      navigate(item.key)
    }
  }

  function handleCollapseSidebar() {
    dispatch(toggleSidebar())
  }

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
        clearHiddenActions()
        window.location.href = `${VITE_HAZWOPER_URL}login?redirect_url=${loginValue.session_id}`
      })
      // localStorage.removeItem('app-login-session')
      // clearHiddenActions()
      // window.location.href = `${VITE_HAZWOPER_URL}login`
    } catch (error: any) {
      toast({
        variant: 'success',
        title: error?.message ?? 'Something Went Wrong!',
      })
    }
  }

  return (
    <div className="mt-2">
      {SIDEBAR_DATA.map((item: any) => {
        let active = childActive
        if (!item?.child) {
          active = active?.split('-')[0] as string
        }
        return (
          <Collapsible.Root
            key={item.title}
            className="CollapsibleRoot p-0 w-full relative"
            open={open === item.key}
            onOpenChange={() => handleCollapse(item.key, item)}
          >
            <Collapsible.Trigger asChild>
              <div
                className={`
                     ${
                       active === item.key ||
                       location?.pathname.endsWith(item.key)
                         ? 'text-black bg-white font-semibold '
                         : ''
                     } 
                        ${item.title === 'Collapse Sidebar' ? 'fixed bottom-2 hidden md:flex ' : 'realtive'} flex items-center justify-center   ${isSidebarOpen || drawer ? 'h-9 rounded-lg pr-4 align-middle justify-between my-1 w-44' : 'w-16 hover:border-r-2 hover:border-r-primary text-center align-middle '} transition-colors duration-300 hover:bg-gray-200 text-black  cursor-pointer`}
                onClick={() =>
                  routeHandler({ key: item.key, child: item.child?.length })
                }
              >
                {/* <Drawer/> */}
                {isSidebarOpen || drawer ? (
                  <div
                    className={`flex items-center gap-2 p-2 py-3 ${item.title === 'Collapse Sidebar' ? 'fixed bottom-1 hidden md:flex' : 'realtive'}`}
                  >
                    <span className="flex items-center justify-center bg-gray-100 rounded-md text-sm  text-slate-700 px-1 py-1 h-7 w-7 ">
                      {item.icon}
                    </span>
                    <span className="w-full flex-1 text-sm text-slate-700">
                      {item.title}
                    </span>
                  </div>
                ) : (
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          className={`${item.title === 'Collapse Sidebar' ? 'py-2 hidden md:flex' : ''}`}
                        >
                          {item.title === 'Collapse Sidebar'
                            ? item.icon_2
                            : item.icon}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        <p className="z-[9999]">{item.title}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}

                {isSidebarOpen && item?.child && item?.child?.length > 0 && (
                  <button>
                    {open === item.key ? (
                      <i className="fa-solid fa-chevron-up" />
                    ) : (
                      <i className="fa-solid fa-chevron-down" />
                    )}
                  </button>
                )}
              </div>
            </Collapsible.Trigger>
            <Collapsible.Content className="space-y-2 text-center">
              {item?.child &&
                item?.child?.length > 0 &&
                item?.child.map((childItem: any, index: number) => (
                  <Link
                    to={childItem?.key}
                    onClick={() => handleClickChild(`${item.key}-${index}`)}
                    key={childItem.title}
                    className={`
                        ${
                          active === `${item.key}-${index}` ||
                          location?.pathname.endsWith(childItem.key)
                            ? 'text-primary bg-secondary/80 font-semibold '
                            : ''
                        }
                          flex items-center gap-5 cursor-pointer  hover:bg-secondary/60 hover:text-primary ${isSidebarOpen || drawer ? 'rounded-lg' : ' hover:border-r-2 hover:border-r-primary justify-center text-center'}
                        `}
                  >
                    {isSidebarOpen || drawer ? (
                      <div className="flex items-center gap-5 ">
                        {' '}
                        {childItem.icon} {childItem.title}
                      </div>
                    ) : (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex items-center gap-5 text-center ">
                              {childItem.icon}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="right">
                            <p className="">{childItem.title}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </Link>
                ))}
            </Collapsible.Content>
          </Collapsible.Root>
        )
      })}
    </div>
  )
}

const SIDEBAR_DATA = [
  // {
  //   key: '/admin/dashboard',
  //   icon: <i className="fa-solid fa-file-lines p-2  " />,
  //   title: 'Dashboard',
  // },

  // {
  //   key: '/admin/users',
  //   icon: <i className="fa-solid fa-user-gear  p-2 text-md  text-center" />,
  //   title: 'Users',
  // },

  {
    key: '/admin/collapse-sidebar',
    icon_2: <FaAnglesRight />,
    icon: <i className="fa-solid fa-angles-left p-2" />,
    title: 'Collapse Sidebar',
  },
  {
    key: '/admin/logout',
    icon: <i className="fa-solid fa-arrow-right-from-bracket p-2 " />,
    title: 'Logout',
  },
]
{
  /* <i className="fa-solid fa-chevrons-right" /> */
}
