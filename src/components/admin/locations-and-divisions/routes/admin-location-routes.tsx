import { Route } from 'react-router-dom'
import { adminLocationRoutes } from './routesConfig'

export const AdminLocationRoutes = adminLocationRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
