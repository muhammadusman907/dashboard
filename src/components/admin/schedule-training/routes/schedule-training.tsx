import { Route } from 'react-router-dom'
import { adminScheduleRoutes } from './routesConfig'

export const AdminScheduleRoutes = adminScheduleRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
