import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { useEffect } from 'react'
import Sidebar from '../ui/sidebar/sidebar'
// import AdminHeader from '../ui/sidebar/admin-header'
import { AdminRightsRole } from '../../assets/constant/constant'
import { RootState } from '../../app/store'
import { useDispatch } from 'react-redux'
// import { useUserModulesQuery } from '../../app/services/api'
import { setAdminModules } from '../../app/reducers/modules'
import { useSelector } from 'react-redux'
// import { useSelector } from 'react-redux'

export function AdminComponentOutlet() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  // const { isSidebarOpen } = useSelector((state: RootState) => state.layout)
  const { admin_module } = useAppSelector((state: RootState) => state.modules)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isSidebarOpen } = useSelector((state: RootState) => state.layout)
  const unprotectedRoutes = [
    '/admin',
    '/admin/orders',
    '/admin/orders/edit',
    '/admin/orders/view',
    '/admin/courses',
    '/admin/online-training',
  ]

  // const filter = {
  //   user_id: loginValue?.id?.toString(),
  //   created_by: loginValue?.created_by?.toString(),
  //   role: 'customer',
  // }
  // const { data, isLoading }: any = useUserModulesQuery(
  //   new URLSearchParams(filter).toString()
  // )
  const data = {
    response: [
      {
        id: 6028,
        company_id: 5817,
        module_id: 1,
        is_enabled: true,
        name: 'Online Training',
        icon: 'fa-solid fa-graduation-cap',
        title: 'ONBOARDING & COMPLIANCE',
        path: '/online-training',
      },
      {
        id: 6029,
        company_id: 5817,
        module_id: 2,
        is_enabled: true,
        name: 'Certificates',
        icon: 'fa-solid fa-certificate',
        title: 'ONBOARDING & COMPLIANCE',
        path: '/certificates',
      },
    ],
  }
  const location = useLocation()
  useEffect(() => {
    if (loginValue && data?.response?.length && !admin_module) {
      dispatch(setAdminModules(data?.response))
    }
    if (data?.response) {
      const findPath =
        data?.response &&
        data?.response.find((item: any) =>
          location.pathname?.includes(item?.path)
        )
      const findLocalPath = unprotectedRoutes.find((item: any) =>
        location.pathname?.startsWith(item)
      )
      if (location?.pathname === '/' || findLocalPath || findPath) {
        if (location?.search !== '') {
          navigate(location?.pathname + location?.search)
        } else {
          navigate(location?.pathname)
        }
      } else {
        navigate('/')
      }
    }
  }, [loginValue, data?.response?.length, location?.pathname])

  return loginValue?.access_token ? (
    AdminRightsRole.includes(loginValue?.role) ? (
      <>
        <div className="relative bg-secondary-foreground">
          <div className="relative flex overflow-y-hidden overflow-x-hidden">
            {/* h-[calc(100vh-82px)] top-[5.1rem]  */}
            <div
              className={`sticky top-0 h-[100vh] z-50 ${isSidebarOpen ? 'xl:w-[200px]' : 'xl:w-[60px]'}`}
            >
              <Sidebar />
            </div>
            <main
              className={`relative flex-1 max-h-[100vh] xs:w-full xl:w-[calc(100%-200px)]`}
            >
              {/* <div className=" sticky top-0 z-40 ">
                <AdminHeader path={location?.pathname} />
              </div> */}
              <div className="overflow-y-auto h-screen relative bg-secondary-foreground ">
                <Outlet />
              </div>
            </main>
          </div>
        </div>
      </>
    ) : (
      <Navigate to="/" state={{ from: location }} />
    )
  ) : (
    <Navigate to="/login" state={{ from: location }} />
  )
}
