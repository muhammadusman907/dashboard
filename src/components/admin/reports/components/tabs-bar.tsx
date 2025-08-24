import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../ui/tabs'
import CourseProgressTable from '../../../common/tables/course-progress-table'
import UserProgressTable from '../../../common/tables/user-progress-table'
import { Button } from '../../../ui/button'
import { useEffect, useRef, useState } from 'react'

const Tabsbar = () => {
  const [scrollValue, setScrollValue] = useState<any>(0)
  const rowContainer = useRef<any>()
  useEffect(() => {
    rowContainer.current.scrollLeft += scrollValue ?? 0
  }, [scrollValue])
  return (
    <div className="relative bg-white rounded-lg text-text w-full ">
      <Tabs
        defaultValue="course-progress"
        className="w-full bg-transparent relative flex flex-col items-center justify-between my-4"
      >
        {/* <Carousel className="w-full max-w-sm"> */}

        <div className="relative w-full flex items-center gap-2  justify-between px-2 md:px-0">
          <Button
            disabled={rowContainer?.current?.scrollLeft === 0}
            onClick={() =>
              setScrollValue((previous: any) =>
                Math.sign(previous) === -1 ? previous - 150 : 0 - 150
              )
            }
            className="rounded-full text-black  md:hidden  h-10 w-10 text-center flex items-center justify-center"
          >
            <i className="fa-solid fa-arrow-left"></i>
          </Button>
          <TabsList
            ref={rowContainer}
            className="bg-white relative inline-flex md:flex justify-start px-6 overflow-x-scroll scrollcls rounded-none w-3/4  md:w-full"
          >
            <TabsTrigger className="bg-transparent" value="course-progress">
              <i className="fa-solid fa-book"></i> &nbsp; Course Progress
            </TabsTrigger>
            <TabsTrigger className="bg-transparent" value="user-progress">
              <i className="fa-solid fa-magnifying-glass"></i> &nbsp; User
              Progress
            </TabsTrigger>
          </TabsList>
          <Button
            onClick={() =>
              setScrollValue((previous: any) =>
                Math.sign(previous) != -1 ? previous + 150 : 0 + 150
              )
            }
            className="rounded-full text-black  md:hidden  h-10 w-10 text-center flex items-center justify-center"
          >
            {' '}
            <i className="fa-solid fa-arrow-right"></i>
          </Button>
        </div>

        <TabsContent value="course-progress" className="w-full">
          <CourseProgressTable />
        </TabsContent>
        <TabsContent value="user-progress" className="w-full">
          <UserProgressTable />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Tabsbar
