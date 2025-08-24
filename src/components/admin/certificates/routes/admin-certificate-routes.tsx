import { Route } from 'react-router-dom'
import { adminCertificateRoutes } from './routesConfig'

export const AdminCertificateRoutes = adminCertificateRoutes.map(
  (route, index) => (
    <Route key={index} path={route.path} element={route.element} />
  )
)
