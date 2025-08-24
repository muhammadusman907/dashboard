// import './App.css'
// ************ Hooks **************
import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'

// ********** Libraries **********
import { Routes, Route, BrowserRouter as Router } from 'react-router-dom'
import { LoadScript, Libraries } from '@react-google-maps/api'

// ********* Common Component *********
import Home from '../components/app/home/home'
import { PrivateOutlet } from '../components/utils/private-outlet'
import UserForm from '../components/user-form/user-form'
import { AdminOutlet } from '../components/utils/admin-outlet'
import AdminDashboard from '../components/admin/dashboard/dashboard'
import Loader from '../components/Loader/Loader'
import { setIsLoading } from '../app/reducers/loaderSlice'
import { RouteProvider } from '../components/common/hooks/use-previous-history'
import HazLogin from '../components/login/haz-login'
import Login from '../components/login/login'

// ************ Routes *************
import { CertificatesRoutes } from '../components/app/certificates/routes/certificate-routes'
import { OnlineTrainingRoutes } from '../components/app/online-training/routes/online-training-routes'
import { AdminOrdersRoutes } from '../components/admin/orders/routes/order_routes'
import { AdminIncidentRoutes } from '../components/admin/incident-and-hazard/routes/incident-and-hazard-routes'
import { AdminScheduleRoutes } from '../components/admin/schedule-training/routes/schedule-training'
import { AdminOnlineTrainingRoutes } from '../components/admin/online-training/routes/online-training-routes'
import { AdminCertificateRoutes } from '../components/admin/certificates/routes/admin-certificate-routes'
import { AdminReportRoutes } from '../components/admin/reports/routes/admin-report-routes'
import { AdminWorkerRoutes } from '../components/admin/workers/routes/admin-worker-routes'
import { AdminUserRoutes } from '../components/admin/users/routes/admin-user-routes'
import { UserRoutes } from '../components/admin/users/routes/user-routes'
// import { AdminLocationRoutes } from '../components/admin/locations-and-divisions/routes/admin-location-routes'
// import { AdminPositionRoutes } from '../components/admin/positions-and-roles/routes/admin-location-routes'
// import { onMessage } from 'firebase/messaging'
// import { messaging } from '../components/utils/firebase.config'
// import WorkerSignupForm from '../components/admin/workers/components/signups/signup-form'
import { AdminComponentOutlet } from '../components/utils/admin-component-outlet'
import { TourProvider } from '../components/admin/dashboard/state-mangement/tour-button'

// const { VITE_APP_VAPID_KEY } = import.meta.env
export const AppRouter = () => {
  const dispatch = useDispatch()
  const [loading, setLocalLoading] = useState<any>(true)
  const libraries: Libraries = ['places', 'geometry']

  // Firebase
  // async function requestPermission() {
  //   //requesting permission using Notification API
  //   const permission = await Notification.requestPermission()

  //   if (permission === 'granted') {
  //     const token = await getToken(messaging, {
  //       vapidKey: VITE_APP_VAPID_KEY,
  //     })

  //     //We can send token to server
  //     console.log('Token generated : ', token)
  //   } else if (permission === 'denied') {
  //     //notifications are blocked
  //     alert('You denied for the notification')
  //   }
  // }

  // useEffect(() => {
  //   requestPermission()
  // }, [])

  // useEffect(() => {
  //   onMessage(messaging, (payload) => {
  //     console.log('Payload:: ', payload)
  //   })
  // }, [])

  useEffect(() => {
    ;(async () => {
      setLocalLoading(false)
      dispatch(setIsLoading(false))
    })()
  }, [window !== undefined])
  const GOOGLE_MAP_API_URL = import.meta.env.VITE_GOOPGLE_MAP_API
  const BASE_URL = import.meta.env.VITE_BASE_PATH || ''
  return (
    <div>
      {loading && <Loader loader={loading} />}
      <LoadScript googleMapsApiKey={GOOGLE_MAP_API_URL} libraries={libraries}>
        <TourProvider>
          <Router basename={BASE_URL}>
            <RouteProvider>
              <Routes>
                <Route path="/login" element={<Login />} />

                {/* Handle Hazwoper login */}
                <Route
                  path="/login/:token/:session_id?/:redirect_from?/:order_id?"
                  element={<HazLogin />}
                />
                {/* Self signup login form */}
                {/* <Route path="/anonymous/:id" element={<WorkerSignupForm />} /> */}

                {/* Work */}
                <Route path="/" element={<PrivateOutlet />}>
                  <Route index element={<Home />} />

                  {/* My Account */}
                  {UserRoutes}

                  {/* Online Traning */}
                  {OnlineTrainingRoutes}

                  {/* --- Certificates --- */}
                  {CertificatesRoutes}

                  {/* Users */}
                  <Route path="/user" element={<UserForm />} />
                </Route>

                {/* Admin  */}
                <Route path="/admin" element={<AdminOutlet />}>
                  <Route index element={<AdminDashboard />} />
                  {/* --- Incident and Hazard --- */}
                  {AdminIncidentRoutes}

                  {/* --- Schedule Training --- */}
                  {AdminScheduleRoutes}

                  {/* --- Online Training --- */}
                  {/* {AdminOnlineTrainingRoutes} */}

                  {/* ---- Location And Division ------ */}
                  {/* {AdminLocationRoutes} */}
                  {/* positions and roles */}
                  {/* {AdminPositionRoutes} */}
                </Route>

                {/* Admin Components */}
                <Route path="/admin" element={<AdminComponentOutlet />}>
                  {/* my training */}
                  {/* {OnlineTrainingRoutes} */}
                  {/* --- Online Training --- */}
                  {AdminOnlineTrainingRoutes}

                  {/* --- Certificate --- */}
                  {AdminCertificateRoutes}

                  {/* --- Worker --- */}
                  {AdminWorkerRoutes}

                  {/* Oders */}
                  {AdminOrdersRoutes}

                  {/* --- Reports --- */}
                  {AdminReportRoutes}
                  {/* --- Users --- */}
                  {AdminUserRoutes}
                </Route>
              </Routes>
            </RouteProvider>
          </Router>
        </TourProvider>
      </LoadScript>
    </div>
  )
}
