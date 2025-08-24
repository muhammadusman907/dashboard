import * as Collapsible from '@radix-ui/react-collapsible'
import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../tooltip'
import { RootState } from '../../../app/store'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { PiCertificateDuotone } from 'react-icons/pi'
import { IoLibrary } from 'react-icons/io5'
import ORDER from '../../../assets/icon/order.svg'
import REPORT from '../../../assets/icon/report.svg'
import { BookOpen, LayoutDashboard } from 'lucide-react'
type ContentType = {
  drawer?: boolean
}
export default function Content({ drawer }: ContentType) {
  const { isSidebarOpen } = useSelector((state: RootState) => state.layout)

  const [open, setOpen] = React.useState<string | null>('/admin/dashboard')
  const [childActive, setChildActive] =
    React.useState<string>('/admin/dashboard')
  const location = useLocation()
  const navigate = useNavigate()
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
    if (!item?.child) navigate(item.key)
  }
  return (
    <div className="mt-4">
      {SIDEBAR_DATA.map((item: any) => {
        let active = childActive
        if (!item?.child) {
          active = active?.split('-')[0] as string
        }
        return (
          <Collapsible.Root
            key={item.title}
            className="CollapsibleRoot p-0 w-full relative "
            open={open === item.key}
            onOpenChange={() => handleCollapse(item.key, item)}
          >
            <Collapsible.Trigger asChild>
              <div
                className={`
                     ${
                       active === item.key ||
                       location?.pathname.endsWith(item.key)
                         ? 'text-black bg-gray-300  '
                         : ''
                     } text-black
                        relative flex items-center justify-center w-full text-xs ${isSidebarOpen || drawer ? 'h-9 rounded-lg pr-4 align-middle justify-between my-1' : ' hover:border-r-2 hover:border-r-primary text-center align-middle'} transition-colors duration-300 hover:bg-gray-200 hover:text-black  cursor-pointer mt-2`}
                onClick={() =>
                  routeHandler({ key: item.key, child: item.child?.length })
                }
              >
                {/* <Drawer/> */}

                {isSidebarOpen || drawer ? (
                  <div className="flex items-center gap-2 p-2 py-3 relative ">
                    <span
                      className={` bg-gray-100 rounded-md h-7 w-7 flex items-center justify-center text-slate-700 text-xs`}
                    >
                      {item.icon}
                    </span>
                    <span
                      className={`w-full flex-1 text-sm text-slate-700 ${!drawer ? 'text-slate-700' : 'text-slate-700'}`}
                    >
                      {item.title}
                    </span>
                  </div>
                ) : (
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="p-2">{item.icon}</div>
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
                          flex items-center gap-5 cursor-pointer hover:bg-secondary/60 hover:text-primary ${isSidebarOpen || drawer ? 'rounded-lg' : ' hover:border-r-2 hover:border-r-primary justify-center text-center'}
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
  {
    key: '/admin',
    icon: <LayoutDashboard className="h-4 w-4" />,
    title: 'Dashboard',
  },
  {
    key: '/admin/my-training',
    icon: <BookOpen className="h-4 w-4" />,
    title: 'My Training',
  },
  {
    key: '/admin/courses',
    icon: <IoLibrary className="h-4 w-4 " />,
    title: 'Courses Library',
  },
  {
    key: '/admin/certificates',
    icon: <PiCertificateDuotone className="h-4 w-4" />,
    title: 'Certificates',
  },
  {
    key: '/admin/employees',
    icon: <i className="fa-solid fa-users" />,
    title: 'Employees',
  },
  {
    key: '/admin/orders',
    icon: <img src={ORDER} className="h-5 w-5 " />,
    title: 'Orders',
  },
  {
    key: '/admin/reports',
    icon: <img src={REPORT} className="h-5 w-5 " />,
    title: 'Reports',
  },

  // {
  //   key: '/admin/projects',
  //   icon: <i className="fa-solid fa-user-tie  " />,
  //   title: 'Projects',
  // },
  // {
  //   key: '/admin/locations',
  //   icon: <i className="fa-solid fa-location-dot " />,
  //   title: 'Location',
  // },
  // {
  //   key: '/admin/positions',
  //   icon: <i className="fa-solid fa-sailboat"></i>,
  //   title: 'Position',
  // },
  // {
  //   key: '/admin/tickets1',
  //   icon: <i className="fa-solid fa-laptop-code " />,
  //   title: 'Tickets1',
  // },
  // {
  //   key: '/admin/tickets2',
  //   icon: <i className="fa-solid fa-screwdriver-wrench " />,
  //   title: 'Tickets2',
  // },
  // {
  //   key: '/reports',
  //   icon: <i className="fa-solid fa-chart-line p-4 rounded-full" />,
  //   title: 'Reports',
  //   child: [
  //     {
  //       key: '/admin/reports/users',

  //       icon: <i className={` fa-solid fa-users p-4 rounded-full`} />,
  //       title: 'Users',
  //     },
  //     {
  //       key: '/admin/reports/project',

  //       icon: <i className=" fa-solid fa-diagram-project p-4 rounded-full" />,
  //       title: 'Projects',
  //     },
  //     {
  //       key: '/admin/reports/tickets',

  //       icon: <i className=" fa-solid fa-ticket p-4 rounded-full" />,
  //       title: 'Tickets',
  //     },
  //   ],
  // },
  // {
  //   key: "/admin/settings",
  //   icon: <i className="fa-solid fa-gear p-4 rounded-full" />,
  //   title: "Settings",
  //   child: [
  //     {
  //       key: "/admin/settings/roles",

  //       icon: <i className={` fa-solid fa-users-gear  p-4 `} />,
  //       title: "Roles",
  //     },
  //     {
  //       key: "/admin/settings/resources",

  //       icon: <i className=" fa-solid fa-folder-tree p-4 rounded-full" />,
  //       title: "Resources",
  //     },
  //   ],
  // },
]
