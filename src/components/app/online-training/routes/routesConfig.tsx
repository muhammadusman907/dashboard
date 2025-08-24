import OnlineTraining from '../online-training'
import CourseView from '../course-view'
import CustomHeader from '../../../common/drawers/custom-header'
import OnlineTrainingHeader from '../../../admin/online-training/components/headers'
import { CourseListStateProvider } from '../../../admin/online-training/components/state-management/online-training-state-context'
import { BookOpen } from 'lucide-react'

export const onlineTrainingRoutes = [
  {
    path: '/online-training',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          HeaderComponent={OnlineTrainingHeader}
          headerLogo={<BookOpen className="h-4 w-4" />}
          prev="/"
          headingText="My Training"
        >
          <OnlineTraining />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/online-training/:id',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          HeaderComponent={OnlineTrainingHeader}
          headerLogo={<BookOpen className="h-4 w-4" />}
          prev="/"
          headingText="My Training"
        >
          <CourseView />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
]
