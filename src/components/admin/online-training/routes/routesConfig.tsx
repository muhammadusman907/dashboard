import TableWIthTabs from '../../../common/tables/table-with-tabs/table-with-tabs'
import { CourseListStateProvider } from '../components/state-management/online-training-state-context'
import { ReportActivityStateProvider } from '../../reports/activity-state-context'
import OnlineTrainingHeader from '../components/headers'
import CourseDataTable from '../components/course-table'
import EnrolledCourseUsers from '../components/enrolled-course-user-table'
import UserActivityLessonTable from '../../../common/tables/user-activity-lesson-table'
import UserActivityTopicTable from '../../../common/tables/user-activity-topic-table'
import UserActivityQuizTable from '../../../common/tables/user-activity-quiz-table'
import CustomHeader from '../../../common/drawers/custom-header'
// import { AddUserForm } from '../../orders/components/addUserForm'
import { SwapUserForm } from '../../orders/components/swapUserForm'
import CourseDataListing from '../components/course-list'
import CourseView from '../../../app/online-training/course-view'
import { BookOpen } from 'lucide-react'
import { IoLibrary } from 'react-icons/io5'
import { AddUserForm } from '../../orders/components/addUserInCourse'
export const adminOnlineTrainingRoutes = [
  {
    path: '/admin/courses',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          HeaderComponent={OnlineTrainingHeader}
          headerLogo={<IoLibrary className="h-4 w-4 " />}
          prev="/admin"
          headingText="Course Library"
        >
          <CourseDataTable pageName="account" />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/my-training/:order_id?',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          HeaderComponent={OnlineTrainingHeader}
          headerLogo={<BookOpen className="h-6 w-6" />}
          prev="/admin"
          headingText="My Training"
        >
          <CourseDataListing />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/online-training/:id',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          HeaderComponent={OnlineTrainingHeader}
          headerLogo={<BookOpen className="h-6 w-6" />}
          prev="/admin"
          headingText="My Training"
        >
          <CourseView />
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
  {
    path: '/admin/courses/adduser/:course_id/:leader_id',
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
  {
    path: '/admin/courses/swapuser/:id',
    element: (
      <CourseListStateProvider>
        <CustomHeader
          isOpen={true}
          headerLogo="fa-retweet"
          HeaderComponent={OnlineTrainingHeader}
          prev="/admin/courses"
          headingText="Swap User"
        >
          <SwapUserForm />
        </CustomHeader>
      </CourseListStateProvider>
    ),
  },
  {
    path: '/admin/courses/:id/:order_id?',
    element: (
      <ReportActivityStateProvider>
        {/* <ProfileStateProvider> */}
        <CourseListStateProvider>
          <CustomHeader
            isOpen={true}
            HeaderComponent={OnlineTrainingHeader}
            headerLogo="fa-solid fa-graduation-cap"
            prev="/admin/courses"
            headingText="Course Details"
          >
            <EnrolledCourseUsers />
          </CustomHeader>
        </CourseListStateProvider>
        {/* </ProfileStateProvider> */}
      </ReportActivityStateProvider>
    ),
  },
  {
    path: '/admin/courses/:id/user-activity',
    element: (
      <ReportActivityStateProvider>
        <CourseListStateProvider>
          <CustomHeader
            isOpen={true}
            HeaderComponent={OnlineTrainingHeader}
            headerLogo="fa-solid fa-graduation-cap"
            prev="/admin/courses"
            headingText="User Activities"
          >
            <TableWIthTabs
              tabs={[
                {
                  title: 'Lessons',
                  value: 'lessons',
                  component: <UserActivityLessonTable />,
                },
                {
                  title: 'Topics',
                  value: 'topics',
                  component: <UserActivityTopicTable />,
                },
                {
                  title: 'Quizes',
                  value: 'quizes',
                  component: <UserActivityQuizTable />,
                },
              ]}
            />
          </CustomHeader>
        </CourseListStateProvider>
      </ReportActivityStateProvider>
    ),
  },
]
