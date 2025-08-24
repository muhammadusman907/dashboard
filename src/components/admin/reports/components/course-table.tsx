import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/table'
import { Progress } from '../../../ui/progress'
import { ScrollArea, ScrollBar } from '../../../ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../ui/select'
import { Button } from '../../../ui/button'

const initialFilter = {
  first: 0,
  rows: 10,
  lang_id: 1,
}

const CourseTable = () => {
  const [filters, setFilters] = useState<any>(initialFilter)
  const data = [
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 18,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 10,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 22,
    },
    {
      course_name: 'course one',
      lesson_selected: '4/6/7',
      traning_time: '30mint',
      worked_assignments: '4(+0)',
      compliance: 5,
    },
  ]

  function handlePagination(page: number) {
    if (page < 0) return
    setFilters((prevFilters: any) => ({ ...prevFilters, first: page }))
  }
  return (
    <>
      <div className="rounded-md border border-border">
        <ScrollArea className="w-full ">
          <ScrollBar orientation="horizontal"></ScrollBar>
          <Table>
            <TableCaption>A list of your recent invoices.</TableCaption>
            <TableHeader>
              <TableRow>
                {[
                  'Course Name',
                  'Lessons Selected',
                  'Training Time',
                  'Worked Assignments',
                  'Compliance',
                ].map((item, index) => {
                  return (
                    <TableHead key={index} className="w-[100px]">
                      {item}
                    </TableHead>
                  )
                })}
              </TableRow>
            </TableHeader>

            <TableBody>
              {data.map((items, index) => {
                return (
                  <TableRow key={index}>
                    <>
                      <TableCell className="font-medium">
                        {items.course_name}
                      </TableCell>
                      <TableCell className="font-medium">
                        {items.lesson_selected}
                      </TableCell>
                      <TableCell className="font-medium">
                        {items.traning_time}
                      </TableCell>
                      <TableCell className="font-medium">
                        {items.traning_time}
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex  gap-2 items-center">
                          <span>{items.compliance}% &nbsp;</span>
                          <Progress
                            indicatorColor="bg-primary"
                            className="w-full  "
                            value={items?.compliance}
                          />
                        </div>
                      </TableCell>
                    </>
                  </TableRow>
                )
              })}

              {/* <TableCell>Paid</TableCell>
                        <TableCell>Credit Card</TableCell>
                        <TableCell className="text-right">$250.00</TableCell> */}
              {/* </TableRow> */}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 flex w-[100px] items-center justify-start text-sm font-medium">
          Page {filters.first + 1} of{' '}
          {/* {Math.ceil((data?.count ?? 0) / filters.rows)} */}
        </div>

        <div className="flex items-center justify-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Rows per page</p>
            <Select
              value={`${filters.rows}`}
              onValueChange={(value) => {
                setFilters((prevFilters: any) => ({
                  ...prevFilters,
                  rows: Number(value),
                  first: 0,
                }))
                // table.setPageSize(Number(value));
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue placeholder={filters.rows} />
              </SelectTrigger>
              <SelectContent side="top">
                {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => handlePagination(0)}
              disabled={filters.first === 0}
            >
              <span className="sr-only">Go to first page</span>
              {/* <DoubleArrowLeftIcon className="h-4 w-4" /> */}
              icon
            </Button>

            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => handlePagination(filters?.first - 1)}
              disabled={filters?.first === 0}
            >
              <span className="sr-only">Go to previous page</span>
              {/* <ChevronLeftIcon className="h-4 w-4" /> */}
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => handlePagination(filters.first + 1)}
              // disabled={
              //   (filters.first + 1) * filters.rows > (data?.count ?? 0) ||
              //   Math.ceil((data?.count ?? 0) / filters.rows) ==
              //     filters.first + 1
              // }
            >
              <span className="sr-only">Go to next page</span>
              {/* <ChevronRightIcon className="h-4 w-4" /> */}
            </Button>

            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
              // onClick={() =>
              //   handlePagination(
              //     Math.ceil((data?.count ?? 0) / filters.rows) - 1,
              //   )
              // }
              // disabled={
              //   (filters.first + 1) * filters.rows > (data?.count ?? 0) ||
              //   Math.ceil((data?.count ?? 0) / filters.rows) ==
              //     filters.first + 1
              // }
            >
              <span className="sr-only">Go to last page</span>
              {/* <DoubleArrowRightIcon className="h-4 w-4" /> */}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

export default CourseTable
