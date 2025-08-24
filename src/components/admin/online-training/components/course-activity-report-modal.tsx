import { useState, useEffect } from 'react'
import { CalendarIcon } from '@radix-ui/react-icons'
import { addDays, format } from 'date-fns'
import { DateRange } from 'react-day-picker'

import { Button } from '../../../ui/button'
import { Calendar } from '../../../ui/calender'
import { useLazyMyCoursesQuery } from '../../../../app/services/courses'
import { exportToPDF } from '../../../utils/pdf-make'
import { exportToExcel } from '../../../utils/xlsx'
import { exportTrainingListFileHeaders, Resources } from './course-table'

type CourseActivityReportType = {
  modalProps: {
    user_id: number
    created_by: number
    downloadPDF: boolean
    downloadCSV: boolean
    onClose: () => void
  }
}

export default function CourseActivityReport({
  modalProps,
}: CourseActivityReportType) {
  // API
  const [trigger, { data, isLoading }] = useLazyMyCoursesQuery()

  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(2022, 0, 20),
    to: addDays(new Date(2022, 0, 20), 20),
  })

  const [showCalendar, setShowCalendar] = useState(false)
  const handleSubmit = () => {
    trigger({
      user_id: modalProps.user_id,
      first: 0,
      rows: 100000000000,
      from: date?.from,
      to: date?.to,
    })
  }

  const handleTrainingListDownload = (target: string) => {
    if ((data as any)?.response?.data.length) {
      const formatData: (number | string)[][] = (
        data as any
      )?.response?.data?.map((item: Resources) => [
        item.name,
        item.title,
        item.hours,
        item.quantity,
        item.total_count,
        item.total_progress,
        item.total_completed,
      ])

      if (target === 'training-list-pdf')
        exportToPDF(
          exportTrainingListFileHeaders,
          formatData,
          'Course List PDF'
        )
      else
        exportToExcel(
          exportTrainingListFileHeaders,
          formatData,
          'Course List CSV'
        )
    }
  }

  useEffect(() => {
    if (!isLoading && (data as any)?.response?.data?.length) {
      if (modalProps.downloadPDF)
        handleTrainingListDownload('training-list-pdf')
      else handleTrainingListDownload('training-list-csv')
      modalProps.onClose()
    }
  }, [isLoading, data])

  return (
    <div className="flex flex-col items-center h-96">
      <h1 className="font-bold">Select Date Range</h1>
      <div className="relative">
        <Button
          id="date"
          variant={'outline'}
          className={`w-[300px] justify-start text-left font-normal ${!date && 'text-muted-foreground'}`}
          onClick={() => setShowCalendar(!showCalendar)}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date?.from ? (
            date.to ? (
              <>
                {format(date.from, 'LLL dd, y')} -{' '}
                {format(date.to, 'LLL dd, y')}
              </>
            ) : (
              format(date.from, 'LLL dd, y')
            )
          ) : (
            <span>Pick a date</span>
          )}
        </Button>
        {showCalendar && (
          <div className="absolute z-10 mt-2 p-2 border border-gray-300 bg-white rounded shadow-lg">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={date?.from}
              selected={date}
              onSelect={setDate}
              numberOfMonths={2}
            />
            <div className="flex justify-end mt-2">
              <Button onClick={() => setShowCalendar(false)}>Close</Button>
            </div>
          </div>
        )}
      </div>
      <Button onClick={handleSubmit} className="mt-4">
        Submit
      </Button>
    </div>
  )
}
