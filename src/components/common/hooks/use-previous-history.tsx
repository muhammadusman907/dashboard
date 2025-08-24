import React, {
  createContext,
  useContext as useRouterProviderContext,
  useEffect,
  useRef,
  ReactNode,
  useState,
  Dispatch,
} from 'react'
import { useLocation } from 'react-router-dom'

const RouteContext = createContext<
  | {
      previousRoute: string
      selectedTab: string
      setSelectedTab: Dispatch<React.SetStateAction<string>>
      routeBeforeActivity: string
    }
  | undefined
>(undefined)

export const RouteProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const location = useLocation()
  const currentRoute = useRef(location.pathname)
  const previousRoute = useRef(location.pathname)
  const [selectedTab, setSelectedTab] = useState('')
  const routeBeforeActivity = useRef('')

  useEffect(() => {
    if (!location.pathname.includes('user-activity')) {
      // Store the route before 'user-activity'
      routeBeforeActivity.current = location.pathname
    }
    previousRoute.current = currentRoute.current
    currentRoute.current = location.pathname
  }, [location])

  return (
    <RouteContext.Provider
      value={{
        previousRoute: previousRoute.current,
        selectedTab,
        setSelectedTab,
        routeBeforeActivity: routeBeforeActivity.current,
      }}
    >
      {children}
    </RouteContext.Provider>
  )
}

export const useRoute = () => {
  const context = useRouterProviderContext(RouteContext)
  if (context === undefined) {
    throw new Error('useRoute must be used within a RouteProvider')
  }
  return context
}
