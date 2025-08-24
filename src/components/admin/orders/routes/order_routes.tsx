import { Route } from 'react-router-dom'
import { adminOrdersRoutes } from './routesConfig'

export const AdminOrdersRoutes = adminOrdersRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
