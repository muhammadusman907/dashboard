import { Route } from 'react-router-dom'
import { adminOnlineTrainingRoutes } from './routesConfig'

export const AdminOnlineTrainingRoutes = adminOnlineTrainingRoutes.map(
  (route, index) => (
    <Route key={index} path={route.path} element={route.element} />
  )
)
