import CustomHeader from '../../../common/drawers/custom-header'
// import MainDrawerCustomHeader1 from '../../../common/drawers/main-drawer-custom-header-1'
// import MainDrawerCustomHeader2 from '../../../common/drawers/main-drawer-custom-header-2'
import OrderDataTable from '../../../common/tables/order-table'
import OnlineTrainingHeader from '../../online-training/components/headers'
import { CourseListStateProvider } from '../../online-training/components/state-management/online-training-state-context'
// import WorkerListHeader from '../../workers/components/headers/worker-list-header'
// import { WorkerListStateProvider } from '../../workers/components/state-management/worker-state-context'
// import { AddUserForm } from '../components/addUserForm'
import { SwapUserForm } from '../components/swapUserForm'
// import OrderHeader from '../headers/order-header'
import OrderView from '../order-view'
import ORDER from '../../../../assets/icon/order.svg'
import { UserPlus } from 'lucide-react'
import { HiOutlineSwitchHorizontal } from 'react-icons/hi'
import { AddUserForm } from '../components/addUserInCourse'
// import CustomHeader from './../../../common/drawers/custom-header';

export const adminOrdersRoutes = [
  {
    path: '/admin/orders',
    element: (
      <CourseListStateProvider>
        {/* <WorkerListStateProvider> */}
        <CustomHeader
          isOpen={true}
          headerLogo={<img src={ORDER} className="h-5 w-5 " />}
          HeaderComponent={OnlineTrainingHeader}
          prev="/admin"
          headingText="Orders"
        >
          <OrderDataTable />
        </CustomHeader>
        {/* </WorkerListStateProvider> */}
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/orders/view/:id',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          headerLogo={<img src={ORDER} className="h-5 w-5 " />}
          HeaderComponent={OnlineTrainingHeader}
          prev="/admin/orders"
          headingText="Order Details"
        >
          <OrderView />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/orders/adduser/:course_id/:id?',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          headerLogo={<UserPlus className="h-6 w-6" />}
          HeaderComponent={OnlineTrainingHeader}
          prev="/admin/orders"
          headingText="Register Employee"
        >
          <AddUserForm />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/orders/swapuser/:id',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          headerLogo={<HiOutlineSwitchHorizontal className="h-6 w-6" />}
          HeaderComponent={OnlineTrainingHeader}
          prev="/admin/orders"
          headingText="Swap User"
        >
          <SwapUserForm />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/courses/adduser/:course_id?/:id?',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          headerLogo="fa-cart-shopping"
          HeaderComponent={OnlineTrainingHeader}
          prev="/admin/courses"
          headingText="Add User"
        >
          <AddUserForm />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
]
