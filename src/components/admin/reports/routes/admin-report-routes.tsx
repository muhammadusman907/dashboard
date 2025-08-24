import { Route } from 'react-router-dom'
import { adminReportRoutes } from './routesConfig'

export const AdminReportRoutes = adminReportRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
