import { Route } from 'react-router-dom'
import { certificatesRoutes } from './routesConfig'

export const CertificatesRoutes = certificatesRoutes.map((route, index) => (
  <Route key={index} path={route.path} element={route.element} />
))
