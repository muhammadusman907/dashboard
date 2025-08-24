import { FC } from 'react'
import {
  Table,
  TableRow,
  TableCell,
  TableBody,
  TableHeader,
} from '../../../../ui/table'
import { Link } from 'react-router-dom'
import { dateToUSFormat } from '../../../../utils/helper'
import TableWithTabs from '../../../../common/tables/table-with-tabs/table-with-tabs'
import UserActivityLessonTable from '../../../../common/tables/user-activity-lesson-table'
import UserActivityTopicTable from '../../../../common/tables/user-activity-topic-table'
import UserActivityQuizTable from '../../../../common/tables/user-activity-quiz-table'
const { VITE_AWS_CERTIFICATE_BASE_URL } = import.meta.env

interface Course {
  userName: string
  courseName: string
  certificate?: string
  startDate: string
  endDate: string
  completionPercentage: number
  status: string
}

interface OverviewProps {
  course: Course
}
const OverviewHeader: FC<OverviewProps> = ({ course }) => {
  return (
    <>
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="bg-yellow-400 text-lg font-semibold p-4 flex items-center">
          <i className="fa-solid fa-user mr-2" /> {course.userName}
        </div>
        {/* Scrollable wrapper for the table */}
        <div className="overflow-x-auto">
          <Table className="w-full table-fixed min-w-[600px]">
            <TableHeader className="bg-gray-100">
              <TableRow>
                <TableCell className="font-semibold px-4 py-2">
                  Course Name
                </TableCell>
                <TableCell className="font-semibold px-4 py-2">
                  Certificate Link
                </TableCell>
                <TableCell className="font-semibold px-4 py-2">
                  Start Date
                </TableCell>
                <TableCell className="font-semibold px-4 py-2">
                  End Date
                </TableCell>
                <TableCell className="font-semibold px-4 py-2">
                  Completion %
                </TableCell>
                <TableCell className="font-semibold px-4 py-2">
                  Status
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="bg-gray-50">
                <TableCell className="px-4 py-2">{course.courseName}</TableCell>
                <TableCell className="px-4 py-2">
                  {course.certificate ? (
                    <Link
                      className="font-semibold text-blue-500"
                      to={`${VITE_AWS_CERTIFICATE_BASE_URL}${course.certificate}`}
                      target="_blank"
                    >
                      View Certificate
                    </Link>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell className="px-4 py-2">
                  {dateToUSFormat(course.startDate)}
                </TableCell>
                <TableCell className="px-4 py-2">
                  {dateToUSFormat(course.endDate)}
                </TableCell>
                <TableCell className="px-4 py-2">
                  {course.completionPercentage} %
                </TableCell>
                <TableCell className="px-4 py-2">{course.status}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
      <TableWithTabs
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
            title: 'Quizzes',
            value: 'quizes',
            component: <UserActivityQuizTable />,
          },
        ]}
      />
    </>
  )
}

export default OverviewHeader
