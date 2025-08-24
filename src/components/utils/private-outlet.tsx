import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { useEffect } from 'react'
// import Header from '../ui/sidebar/header'
// import { useUserModulesQuery } from '../../app/services/api'
import { RootState } from '../../app/store'
import { useDispatch } from 'react-redux'
import { setModules } from '../../app/reducers/modules'
const data = {
  response: [
    {
      id: 6062,
      company_id: 2187,
      module_id: 1,
      is_enabled: true,
      name: 'Online Training',
      icon: 'fa-solid fa-graduation-cap',
      title: 'ONBOARDING & COMPLIANCE',
      path: '/online-training',
    },
    {
      id: 6063,
      company_id: 2187,
      module_id: 2,
      is_enabled: true,
      name: 'Certificates',
      icon: 'fa-solid fa-certificate',
      title: 'ONBOARDING & COMPLIANCE',
      path: '/certificates',
    },
  ],
}
export function PrivateOutlet() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const location = useLocation()

  const { module_data } = useAppSelector((state: RootState) => state.modules)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // const filter = {
  //   user_id: loginValue?.id?.toString(),
  //   created_by: loginValue?.created_by?.toString(),
  //   role: loginValue?.role,
  // }
  // const { data, isLoading }: any = useUserModulesQuery(
  //   new URLSearchParams(filter).toString()
  // )

  useEffect(() => {
    if (loginValue && data?.response?.length && !module_data) {
      dispatch(setModules(data.response))
    }
    if (data?.response) {
      const findPath =
        data?.response &&
        data?.response.find((item: any) =>
          location?.pathname?.startsWith(item?.path)
        )

      if (location?.pathname === '/' || findPath) {
        navigate(location?.pathname + location?.search)
      } else if (location?.pathname.includes('/users/edit/')) {
        navigate(location?.pathname + location?.search)
      } else {
        navigate('/')
      }
    }
  }, [loginValue, location?.pathname])

  return loginValue?.access_token ? (
    <>
      <div className="relative  bg-secondary-foreground">
        <div className="sticky top-0 z-40">
          {/* <Header path={location?.pathname} /> */}
        </div>
        <div className="relative flex">
          {/* <div className=" sticky top-[5.1rem] h-[calc(100vh-82px)] z-50">
            <Sidebar />
          </div> */}
          <main className={`relative flex-1 w-full  bg-secondary-foreground`}>
            <Outlet />
          </main>
        </div>
      </div>
    </>
  ) : (
    <Navigate to="/login" state={{ from: location }} />
  )
}
