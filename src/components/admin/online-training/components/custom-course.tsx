import { Link } from 'react-router-dom'
import { Button } from '../../../ui/button'
import CustomCourseDataTable from '../../../common/tables/custom-course-table'
import { useOnlineTrainingStateContext } from './state-management/online-training-state-context'
import { useEffect } from 'react'

type CustomCourseType = {
  pageName: string
  disable?: boolean
}

const CustomCourse = (props: CustomCourseType) => {
  const { setOnlineTrainingProviderState } = useOnlineTrainingStateContext()

  useEffect(() => {
    if (props.pageName) {
      setOnlineTrainingProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName])

  return (
    <div className="  h-full w-full flex flex-col ">
      <div className="px-4 py-2 flex items-center justify-between w-full">
        <div className=" font-medium text-xl">Custom Courses</div>
        <div>
          <Link to={'custom/add'}>
            <Button className=" text-black rounded-lg">Add Course</Button>
          </Link>
        </div>
      </div>
      <CustomCourseDataTable />
    </div>
  )
}

export default CustomCourse
