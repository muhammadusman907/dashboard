import { Route } from 'react-router-dom'
import { onlineTrainingRoutes } from './routesConfig'
export const OnlineTrainingRoutes = onlineTrainingRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
