import CustomHeader from '../../../common/drawers/custom-header'
import OnlineTrainingHeader from '../../online-training/components/headers'
import { CourseListStateProvider } from '../../online-training/components/state-management/online-training-state-context'
// import MainDrawerCustomHeader1 from '../../../common/drawers/main-drawer-custom-header-1'
// import MainDrawerCustomHeader2 from '../../../common/drawers/main-drawer-custom-header-2'
// import TableWIthTabs from '../../../common/tables/table-with-tabs/table-with-tabs'
// import WorkerListHeader from '../components/headers/worker-list-header'
// import { SelfSignupTable } from '../components/signups/signup-table'
import { WorkerListStateProvider } from '../components/state-management/worker-state-context'
import WorkerAction from '../components/worker-action/action'
import { WorkerList } from '../components/worker-list/list'

export const adminWorkerRoutes = [
  {
    path: '/admin/employees',
    element: (
      <CourseListStateProvider>
        <WorkerListStateProvider>
          <CustomHeader
            isOpen={true}
            HeaderComponent={OnlineTrainingHeader}
            headerLogo="fa-solid fa-users"
            prev="/admin"
            headingText="Employees"
          >
            <WorkerList pageName="empolyees-list" />,
            {/* <TableWIthTabs
            tabs={[
              {
                title: 'Empolyees List',
                value: 'empolyees-list',
                component: 
              },
              // {
              //   title: 'Signups',
              //   value: 'Signups',
              //   // icon: 'fa-solid fa-user-plus',
              //   component: <SelfSignupTable pageName="signup-list" />,
              // },
            ]}
          /> */}
          </CustomHeader>
        </WorkerListStateProvider>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/employees/:action/:id?',
    element: (
      <CourseListStateProvider>
        <WorkerListStateProvider>
          <CustomHeader
            isOpen={true}
            HeaderComponent={OnlineTrainingHeader}
            headerLogo="fa-solid fa-user"
            prev="/admin/employees"
            headingText="Employee"
          >
            <WorkerAction pageName="worker-action" />
          </CustomHeader>
        </WorkerListStateProvider>
      </CourseListStateProvider>
    ),
  },
]
