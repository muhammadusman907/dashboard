import MainDrawerCustomHeader1 from '../../../common/drawers/main-drawer-custom-header-1'
import MainDrawerCustomHeader2 from '../../../common/drawers/main-drawer-custom-header-2'
import TableWIthTabs from '../../../common/tables/table-with-tabs/table-with-tabs'
import AddLocationTypeHeader from '../components/headers/add-type-header'
import LocationListHeader from '../components/headers/locations-and-division'
import { AddLocationStateProvider } from '../components/state-management/add-type-location'
import LocationOverveiw from '../location-overview'
import { LocationsAndDivisionsList } from '../locations-and-divisions-list'

export const adminPositionRoutes = [
  {
    path: '/admin/positions',
    element: (
      <AddLocationStateProvider>
        <MainDrawerCustomHeader2
          isOpen={true}
          HeaderComponent={LocationListHeader}
          headerLogo="fa-solid fa-sailboat"
          prev="/admin"
        >
          <TableWIthTabs
            tabs={[
              {
                title: 'Position List',
                value: 'worker-list',
                component: <LocationsAndDivisionsList />,
              },
            ]}
          />
        </MainDrawerCustomHeader2>
      </AddLocationStateProvider>
    ),
  },
  {
    path: '/admin/positions/:action/:id?',
    element: (
      <AddLocationStateProvider>
        <MainDrawerCustomHeader1
          isOpen={true}
          HeaderComponent={AddLocationTypeHeader}
          headerLogo="fa-solid fa-sailboat"
          prev="/admin/positions"
        >
          <TableWIthTabs
            tabs={[
              {
                title: 'Overview',
                value: 'customer-certificate-overview',
                component: <LocationOverveiw />,
              },
              // {
              //   title: 'Assignment',
              //   value: 'customer-certificate-assignment',
              //   component: <LocationOverveiw />,
              // },
              // {
              //   title: 'Approvals',
              //   value: 'customer-certificate-approvals',
              //   component: <LocationOverveiw />,
              // },
            ]}
          />
        </MainDrawerCustomHeader1>
      </AddLocationStateProvider>
    ),
  },
]
