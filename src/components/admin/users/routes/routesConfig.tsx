import CustomHeader from '../../../common/drawers/custom-header'
import MainDrawerCustomHeader1 from '../../../common/drawers/main-drawer-custom-header-1'
// import MainDrawerCustomHeader2 from '../../../common/drawers/main-drawer-custom-header-2'
import OnlineTrainingHeader from '../../online-training/components/headers'
import { CourseListStateProvider } from '../../online-training/components/state-management/online-training-state-context'
import ProfileHeader from '../headers/profile-header'
import { ProfileStateProvider } from '../state-context/profile-state-context'
import EditUser from '../user-edit'

export const adminRoutes = [
  {
    path: '/admin/users/edit/:id',
    element: (
      <CourseListStateProvider>
        <ProfileStateProvider>
          <CustomHeader
            isOpen={true}
            HeaderComponent={(props) => (
              <OnlineTrainingHeader {...props} headingText="Edit Profile" />
            )}
            headingText="Edit Profile"
            headerLogo="fa-solid fa-user"
            prev="/admin"
          >
            <EditUser />
          </CustomHeader>
        </ProfileStateProvider>
      </CourseListStateProvider>
    ),
  },
]

export const userRoutes = [
  {
    path: '/users/edit/:id',
    element: (
      <ProfileStateProvider>
        <MainDrawerCustomHeader1
          isOpen={true}
          HeaderComponent={ProfileHeader}
          headerLogo="fa-solid fa-user"
          prev="/"
        >
          <EditUser />
        </MainDrawerCustomHeader1>
      </ProfileStateProvider>
    ),
  },
]
