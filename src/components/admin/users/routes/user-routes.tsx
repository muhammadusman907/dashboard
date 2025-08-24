import { Route } from 'react-router-dom'
import { userRoutes } from './routesConfig'

export const UserRoutes = userRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
