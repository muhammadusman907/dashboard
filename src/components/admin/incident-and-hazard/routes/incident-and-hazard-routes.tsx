import { Route } from 'react-router-dom'
import { adminIncidentRoutes } from './routesConfig'

export const AdminIncidentRoutes = adminIncidentRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
