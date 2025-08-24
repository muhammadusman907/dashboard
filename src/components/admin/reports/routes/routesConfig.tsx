import CustomHeader from '../../../common/drawers/custom-header'
import CourseProgressTable from '../../../common/tables/course-progress-table'
import TableWIthTabs from '../../../common/tables/table-with-tabs/table-with-tabs'
import UserProgressTable from '../../../common/tables/user-progress-table'
import OnlineTrainingHeader from '../../online-training/components/headers'
import { CourseListStateProvider } from '../../online-training/components/state-management/online-training-state-context'
import { ReportActivityStateProvider } from '../activity-state-context'
import EnrolledUsers from '../components/enrolled-user-table'
import UserActivity from '../components/user-activity'
import REPORT from '../../../../assets/icon/report.svg'

export const adminReportRoutes = [
  {
    path: '/admin/reports',
    element: (
      <CourseListStateProvider>
        <ReportActivityStateProvider>
          <CustomHeader
            isOpen={true}
            headerLogo={<img src={REPORT} className="h-5 w-5 " />}
            HeaderComponent={OnlineTrainingHeader}
            prev="/admin"
            headingText="Reports"
          >
            <TableWIthTabs
              tabs={[
                {
                  title: 'Course Progress',
                  value: 'course-progress',
                  component: <CourseProgressTable />,
                },
                {
                  title: 'User Progress',
                  value: 'user-progress',
                  component: <UserProgressTable />,
                },
              ]}
            />
          </CustomHeader>
        </ReportActivityStateProvider>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/reports/user-activity',
    element: (
      <CourseListStateProvider>
        <ReportActivityStateProvider>
          <CustomHeader
            isOpen={true}
            headerLogo={<img src={REPORT} className="h-5 w-5 " />}
            HeaderComponent={OnlineTrainingHeader}
            prev="/admin/reports"
            headingText="Reports"
          >
            <UserActivity />
          </CustomHeader>
        </ReportActivityStateProvider>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/reports/enrolled-users/:course_id?/:user_id?',
    element: (
      <CourseListStateProvider>
        <ReportActivityStateProvider>
          <CustomHeader
            isOpen={true}
            headerLogo={<img src={REPORT} className="h-5 w-5 " />}
            HeaderComponent={OnlineTrainingHeader}
            prev="/admin/reports"
            headingText="Enrolled Users"
          >
            <EnrolledUsers />
          </CustomHeader>
        </ReportActivityStateProvider>
      </CourseListStateProvider>
    ),
  },
]
