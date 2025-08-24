import { Route } from 'react-router-dom'
import { adminWorkerRoutes } from './routesConfig'

export const AdminWorkerRoutes = adminWorkerRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
