import { Route } from 'react-router-dom'
import { adminRoutes } from './routesConfig'

export const AdminUserRoutes = adminRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
