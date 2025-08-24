import { useEffect, useState } from 'react'
import { Button } from '../../../ui/button'
import { Input } from '../../../ui/input'
import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
import { useLazySearchcourseQuery } from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import { RootState } from '../../../../app/store'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../../ui/course-accordion'
import { Separator } from '../../../ui/separator'
import { useOnlineTrainingStateContext } from './state-management/online-training-state-context'
import { toast } from '../../../ui/use-toast'

type SearchTopicType = {
  pageName: string
  disable?: boolean
}

const SearchTopic = (props: SearchTopicType) => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { setOnlineTrainingProviderState } = useOnlineTrainingStateContext()

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [data, setData] = useState<any>(null)
  const [filters, setFilters] = useState<any>({
    user_id: loginValue?.id?.toString(),
  })

  const [trigger, { data: currentData, isLoading: lazyLoading }]: any =
    useLazySearchcourseQuery()

  const handleSearch = async (type: string) => {
    if (!searchQuery || searchQuery?.trim() === '') {
      return toast({
        variant: 'destructive',
        title: 'Field is empty.',
      })
    }
    setFilters((prevFilters: any) => {
      // const { search, ...rest } = prevFilters;
      const { ...rest } = prevFilters

      if (type == 'clear') setSearchQuery('')
      return type == 'clear'
        ? { ...rest, search: '', first: 0 }
        : { ...prevFilters, search: searchQuery }
    })
    await trigger(
      new URLSearchParams({
        ...filters,
        search: type == 'clear' ? undefined : searchQuery,
      }).toString()
    )
  }

  useEffect(() => {
    if (props.pageName) {
      setOnlineTrainingProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName])

  useEffect(() => {
    const transformedData =
      currentData?.response?.data &&
      currentData?.response.data.reduce((acc: any, item: any) => {
        // Find or create the course object
        let course = acc.find((c: any) => c.course_id === item.course_id)
        if (!course) {
          course = {
            course_name: item.course_name,
            course_id: item.course_id,
            modules: [],
          }
          acc.push(course)
        }

        // Find or create the module object within the course
        let module = course.modules.find(
          (mod: any) => mod.module_id === item.module_id
        )
        if (!module) {
          module = {
            module_name: item.module_name || course?.module_name || '',
            module_id: item.module_id,
            type: 'm',
            module_lessons: [],
          }
          course.modules.push(module)
        } else if (item.search_type === 'm' && item.module_name !== '') {
          // Update the module_name if item is of type 'm' and module_name is provided
          module.module_name = item.module_name || course?.module_name
        }
        // Add lesson to the module's module_lessons array if search_type is 'l'
        if (item.search_type === 'l' && module.module_id === item.module_id) {
          module.module_lessons.push({
            type: 'l',
            lesson_id: item.lesson_id,
            lesson_name: item.lesson_name,
          })
        }

        // You can add similar logic for questions if they are provided
        // Example:
        // if (item.search_type === 'q') {
        //     module.module_lessons.push({
        //         type: 'q',
        //         question_id: item.question_id,
        //         question_name: item.question_name
        //     });
        // }

        return acc
      }, [])
    setData(transformedData?.length ? transformedData : null)
  }, [currentData?.response?.data])

  const getHighlightedText = (text: string, highlight: string) => {
    // Split text by highlight term and include term itself into parts, ignoring case
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'))
    return (
      <p>
        {parts.map((part: string, index: number) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <mark key={index}>{part}</mark>
          ) : (
            part
          )
        )}
      </p>
    )
  }
  return (
    <div className="w-full space-y-2 bg-white rounded-md px-4">
      <div className="flex items-center justify-between my-2 ">
        <div className="  font-semibold capitalize ">
          {/* {props?.type ?? "Customers"} */}
          Search by topic or lessons: &nbsp;
        </div>
        <div className="  font-semibold capitalize border rounded-md p-0.5 border-secondary">
          <div className="flex">
            <Input
              type={'text'}
              value={searchQuery}
              placeholder="Search"
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch('submit')}
              className="border-none rounded-none"
              disabled={filters?.search ? true : false}
            />
            <Button
              onClick={() => handleSearch('submit')}
              className={`w-fit p-2 text-black  disabled:pointer-events-auto disabled:cursor-not-allowed `}
              disabled={filters?.search ? true : false}
            >
              <i className="fa-solid text-xl fa-magnifying-glass te"></i>
            </Button>
            {filters?.search && (
              <Button
                onClick={() => handleSearch('clear')}
                className={`w-fit ml-2 p-2 px-3 text-white bg-red-500  disabled:pointer-events-auto disabled:cursor-not-allowed `}
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </Button>
            )}
          </div>
        </div>
      </div>
      <div
        className={` ${currentData?.response?.data?.length ? 'p-4' : 'p-0'} `}
      >
        {currentData?.response?.data?.length > 0 && (
          <>
            <p>
              Search Result:{' '}
              <span className=" font-medium">
                {currentData?.response?.data?.length}
              </span>{' '}
            </p>
            <Separator />
          </>
        )}
        <ScrollArea className="w-full h-[70vh] pe-4">
          <ScrollBar orientation="horizontal"></ScrollBar>
          {lazyLoading ? (
            <div className="w-full text-2xl text-center flex flex-col gap-2 p-4">
              <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
              Loading...
            </div>
          ) : (
            <>
              {filters?.search &&
              currentData?.response?.data?.length > 0 &&
              data ? (
                <>
                  {data?.map((item: any, index: number) => (
                    <Accordion type={'single'} collapsible key={index}>
                      <AccordionItem
                        value="item-1"
                        className=" b-none border-b-0"
                      >
                        <AccordionTrigger className=" border-b-2">
                          {getHighlightedText(
                            `Course: ${item?.course_name}`,
                            filters?.search
                          )}
                        </AccordionTrigger>
                        <AccordionContent>
                          {item?.modules &&
                            item?.modules.length > 0 &&
                            item?.modules?.map(
                              (child: any, i: number) =>
                                child.module_id && (
                                  <Accordion
                                    className="px-4"
                                    type="single"
                                    key={index + i}
                                    collapsible
                                  >
                                    <AccordionItem
                                      value="item-1"
                                      className=" b-none border-b-0"
                                    >
                                      <AccordionTrigger className=" border-b-2">
                                        {getHighlightedText(
                                          `${child?.module_name}`,
                                          filters?.search
                                        )}
                                      </AccordionTrigger>
                                      <AccordionContent className="mt-4">
                                        {child?.module_lessons &&
                                          child?.module_lessons.map(
                                            (nested: any, j: number) => (
                                              <div
                                                key={index + i + j}
                                                className="px-4 "
                                              >
                                                {' '}
                                                {getHighlightedText(
                                                  nested?.lesson_name,
                                                  filters?.search
                                                )}
                                              </div>
                                            )
                                          )}
                                      </AccordionContent>
                                    </AccordionItem>
                                  </Accordion>
                                )
                            )}
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  ))}
                </>
              ) : (
                <>
                  {filters?.search &&
                  currentData?.response?.data?.length <= 0 &&
                  !data ? (
                    <p className="p-4 font-medium">No Data Found</p>
                  ) : (
                    ''
                  )}
                </>
              )}
            </>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}

export default SearchTopic
