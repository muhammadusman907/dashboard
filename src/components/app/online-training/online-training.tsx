import { FC } from 'react'
import CourseDataListing from './components/course-listing'
// import CourseDataTable from './components/course-table'

interface HomeProps {}

const OnlineTraining: FC<HomeProps> = () => {
  return (
    <div className=" min-h-[90vh] w-full  flex flex-col gap-4 ">
      <CourseDataListing />
      {/* <CourseDataTable /> */}
      {/* <Onboarding title="FORM TOOLS & ONGOING TASKS" status={false} /> */}
    </div>
  )
}

export default OnlineTraining
