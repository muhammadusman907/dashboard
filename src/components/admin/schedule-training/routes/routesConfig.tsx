import MainDrawerCustomHeader1 from '../../../common/drawers/main-drawer-custom-header-1'
import ScheduleTrainingHeader from '../headers/ScheduleTrainingHeader'
import ScheduleTraining from '../../../admin/schedule-training/components/ScheduleTrainingForm'

export const adminScheduleRoutes = [
  {
    path: '/admin/schedule-training',
    element: (
      <MainDrawerCustomHeader1
        isOpen={true}
        HeaderComponent={ScheduleTrainingHeader}
        headerLogo="fa-solid fa-calendar-days"
        prev="/admin"
      >
        <ScheduleTraining />
      </MainDrawerCustomHeader1>
    ),
  },
]
