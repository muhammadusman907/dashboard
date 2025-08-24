import { FC } from 'react'
import { LoginState } from '../../../../../app/types'
import SearchableDropdown from '../../../../common/global-header/searchable-dropdown'

type CourseListType = {
  loginValue: LoginState
}

const CourseListHeader: FC<CourseListType> = () => {
  return (
    <>
      {/* <div className="hidden md:block w-full"> */}
      <SearchableDropdown />
      {/* </div> */}
    </>
  )
}

export default CourseListHeader
