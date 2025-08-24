import { Route } from 'react-router-dom'
import { adminPositionRoutes } from './routesConfig'
export const AdminPositionRoutes = adminPositionRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
