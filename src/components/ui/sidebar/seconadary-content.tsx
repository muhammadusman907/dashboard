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
type ContentType = {
  drawer?: boolean
}
export default function SecondaryContent({ drawer }: ContentType) {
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
    <div className="mt-2">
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
                         ? 'text-primary bg-secondary/80 font-semibold '
                         : ''
                     }
                        relative flex items-center justify-center mb-2 w-full  ${isSidebarOpen || drawer ? 'rounded-lg pr-4 align-middle justify-between' : ' hover:border-r-2 hover:border-r-primary text-center align-middle '} hover:bg-secondary/60 hover:text-primary  cursor-pointer`}
                onClick={() =>
                  routeHandler({ key: item.key, child: item.child?.length })
                }
              >
                {/* <Drawer/> */}

                {isSidebarOpen || drawer ? (
                  <div className="flex items-center gap-5 ">
                    {' '}
                    {item.icon} {item.title}
                  </div>
                ) : (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="">{item.icon}</div>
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

  {
    key: '/admin/users',
    icon: <i className="fa-solid fa-shapes  p-2 text-md  text-center" />,
    title: 'Users',
  },
  {
    key: '/admin/projects',
    icon: <i className="fa-solid fa-circle-info p-2 " />,
    title: 'Projects',
  },
  {
    key: '/admin/tickets4',
    icon: <i className="fa-solid fa-file-signature p-2 rounded-full" />,
    title: 'Tickets3',
  },
]
