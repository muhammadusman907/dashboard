import MainDrawerCustomHeader1 from '../../../common/drawers/main-drawer-custom-header-1'
import MainDrawerCustomHeader2 from '../../../common/drawers/main-drawer-custom-header-2'
import HazardAndIncidentForm from '../components/HazardAndIncidentForm'
import HazardAndIncidentHeader from '../headers/HazardAndIncidentHeader'

export const adminIncidentRoutes = [
  {
    path: '/admin/incident',
    element: (
      <MainDrawerCustomHeader1
        isOpen={true}
        HeaderComponent={HazardAndIncidentHeader}
        headerLogo="fa-solid fa-triangle-exclamation"
        prev="/admin"
      >
        <HazardAndIncidentForm />
      </MainDrawerCustomHeader1>
    ),
  },
  {
    path: '/admin/incident/:type/:id',
    element: (
      <MainDrawerCustomHeader2
        isOpen={true}
        HeaderComponent={HazardAndIncidentHeader}
        headerLogo="fa-solid fa-person-falling-burst"
        prev="/admin"
      >
        <HazardAndIncidentForm />
      </MainDrawerCustomHeader2>
    ),
  },
]
