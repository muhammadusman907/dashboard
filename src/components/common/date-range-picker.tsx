import { useState, useEffect } from 'react'
import { CalendarIcon, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import type { DateRange } from 'react-day-picker'

import { Button } from '../ui/button'
import { Calendar } from '../ui/calender'
import { cn } from '../utils/cn'

interface DateRangePickerProps {
  initialDateRange?: DateRange
  onDateRangeChange?: (dateRange: DateRange | undefined) => void
  className?: string
  placeholder?: string
  numberOfMonths?: number
  disabled?: boolean
  dateDisabled?: (date: Date) => boolean
}

export function DateRangePicker({
  initialDateRange,
  onDateRangeChange,
  className,
  placeholder = 'Filter by issue date',
  numberOfMonths = 2,
  disabled = false,
  dateDisabled,
}: DateRangePickerProps) {
  const [date, setDate] = useState<DateRange | undefined>(initialDateRange)
  const [showCalendar, setShowCalendar] = useState(false)

  // keep in sync with parent
  useEffect(() => {
    setDate(initialDateRange)
  }, [initialDateRange])

  const handleDateSelect = (selectedDate: DateRange | undefined) => {
    setDate(selectedDate)
    onDateRangeChange?.(selectedDate)

    if (selectedDate?.from && selectedDate?.to) {
      setShowCalendar(false)
    }
  }

  const handleClear = () => {
    setDate(undefined)
    onDateRangeChange?.(undefined) // 🔑 notify parent
    setShowCalendar(false)
  }

  return (
    <div className={cn('relative w-full', className)}>
      <div className="flex items-center gap-1 relative">
        <Button
          id="date"
          variant="outline"
          className={cn(
            'flex-1 justify-start text-left font-normal hover:text-black',
            !date && 'text-muted-foreground',
            disabled && 'pointer-events-none opacity-50'
          )}
          onClick={() => setShowCalendar(!showCalendar)}
          disabled={disabled}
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
            <span>{placeholder}</span>
          )}
        </Button>

        {date && (
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-transparent xs:absolute relative xs:right-[-20px] xs:top-[-20px]"
            onClick={handleClear}
            aria-label="Clear date selection"
          >
            <XCircle className="h-5 w-5 text-gray-500 hover:text-red-500 transition-colors" />
          </Button>
        )}
      </div>

      {showCalendar && (
        <div
          className={cn(
            'absolute right-0 mt-2 z-50 w-auto rounded-md border border-gray-200 bg-background p-2 shadow-lg',
            'sm:w-auto',
            'max-sm:fixed max-sm:inset-0 max-sm:w-full max-sm:h-full max-sm:flex max-sm:items-center max-sm:justify-center max-sm:bg-black/50'
          )}
        >
          <div className="bg-background rounded-md p-3 shadow-md">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={date?.from}
              selected={date}
              onSelect={handleDateSelect}
              numberOfMonths={numberOfMonths}
              disabled={dateDisabled}
            />

            <div className="flex justify-between mt-3">
              <Button
                size="sm"
                variant="outline"
                className="text-black"
                onClick={handleClear}
              >
                Clear
              </Button>
              <Button
                size="sm"
                className="text-white bg-emerald-600 hover:bg-emerald-700"
                onClick={() => setShowCalendar(false)}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// import { useState, useEffect } from "react"
// import { CalendarIcon, XCircle } from "lucide-react"
// import { format } from "date-fns"
// import type { DateRange } from "react-day-picker"

// import { Button } from "../ui/button"
// import { Calendar } from "../ui/calender"
// import { cn } from "../utils/cn"

// interface DateRangePickerProps {
//   initialDateRange?: DateRange
//   onDateRangeChange?: (dateRange: DateRange | undefined) => void
//   className?: string
//   placeholder?: string
//   numberOfMonths?: number
//   disabled?: boolean
//   dateDisabled?: (date: Date) => boolean
// }

// export function DateRangePicker({
//   initialDateRange,
//   onDateRangeChange,
//   className,
//   placeholder = "Filter by issue date",
//   numberOfMonths = 2,
//   disabled = false,
//   dateDisabled,
// }: DateRangePickerProps) {
//   const [date, setDate] = useState<DateRange | undefined>(initialDateRange)
//   const [showCalendar, setShowCalendar] = useState(false)

//   // ✅ keep date in sync with parent when initialDateRange changes
//   useEffect(() => {
//     setDate(initialDateRange)
//   }, [initialDateRange])

//   const handleDateSelect = (selectedDate: DateRange | undefined) => {
//     setDate(selectedDate)
//     onDateRangeChange?.(selectedDate)

//     // optional: close calendar once both from/to selected
//     if (selectedDate?.from && selectedDate?.to) {
//       setShowCalendar(false)
//     }
//   }

//   const handleClear = () => {
//     setDate(undefined)
//     onDateRangeChange?.(undefined)
//   }

//   return (
//     <div className={cn("relative w-full", className)}>
//       <div className="flex items-center gap-1">
//         {/* Date display button */}
//         <Button
//           id="date"
//           variant="outline"
//           className={cn(
//             "flex-1 justify-start text-left font-normal hover:text-black",
//             !date && "text-muted-foreground",
//             disabled && "pointer-events-none opacity-50"
//           )}
//           onClick={() => setShowCalendar(!showCalendar)}
//           disabled={disabled}
//         >
//           <CalendarIcon className="mr-2 h-4 w-4" />
//           {date?.from ? (
//             date.to ? (
//               <>
//                 {format(date.from, "LLL dd, y")} - {format(date.to, "LLL dd, y")}
//               </>
//             ) : (
//               format(date.from, "LLL dd, y")
//             )
//           ) : (
//             <span>{placeholder}</span>
//           )}
//         </Button>

//         {/* Clear button */}
//         {date && (
//           <Button
//             variant="ghost"
//             size="icon"
//             className="hover:bg-transparent"
//             onClick={handleClear}
//             aria-label="Clear date selection"
//           >
//             <XCircle className="h-5 w-5 text-gray-500 hover:text-red-500 transition-colors" />
//           </Button>
//         )}
//       </div>

//       {/* Calendar dropdown */}
//       {showCalendar && (
//         <div
//           className={cn(
//             "absolute right-0 mt-2 z-50 w-auto rounded-md border border-gray-200 bg-background p-2 shadow-lg",
//             "sm:w-auto", // desktop dropdown
//             "max-sm:fixed max-sm:inset-0 max-sm:w-full max-sm:h-full max-sm:flex max-sm:items-center max-sm:justify-center max-sm:bg-black/50"
//           )}
//         >
//           <div className="bg-background rounded-md p-3 shadow-md">
//             <Calendar
//               initialFocus
//               mode="range"
//               defaultMonth={date?.from}
//               selected={date}
//               onSelect={handleDateSelect}
//               numberOfMonths={numberOfMonths}
//               disabled={dateDisabled}
//             />

//             <div className="flex justify-between mt-3">
//               <Button
//                 size="sm"
//                 variant="outline"
//                 className="text-black"
//                 onClick={handleClear}
//               >
//                 Clear
//               </Button>
//               <Button
//                 size="sm"
//                 className="text-white bg-emerald-600 hover:bg-emerald-700"
//                 onClick={() => setShowCalendar(false)}
//               >
//                 Done
//               </Button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }

// // import { useState } from 'react'
// // import { CalendarIcon } from '@radix-ui/react-icons'
// // import { format } from 'date-fns'
// // import type { DateRange } from 'react-day-picker'

// // import { Button } from '../ui/button'
// // import { Calendar } from '../ui/calender'
// // import { cn } from '../utils/cn'

// // interface DateRangePickerProps {
// //   initialDateRange?: DateRange
// //   onDateRangeChange?: (dateRange: DateRange | undefined) => void
// //   className?: string
// //   placeholder?: string
// //   numberOfMonths?: number
// //   disabled?: boolean
// //   dateDisabled?: boolean | ((date: Date) => boolean)
// // }

// // export function DateRangePicker({
// //   initialDateRange,
// //   onDateRangeChange,
// //   className,
// //   placeholder = 'Filter by issue date',
// //   numberOfMonths = 2,
// //   disabled = false,
// //   dateDisabled
// // }: DateRangePickerProps) {
// //   const [date, setDate] = useState<DateRange | undefined>(initialDateRange)
// //   const [showCalendar, setShowCalendar] = useState(false)

// //   const handleDateSelect = (selectedDate: DateRange | undefined) => {
// //     setDate(selectedDate)
// //     onDateRangeChange?.(selectedDate)
// //   }
// //   console.log({date,initialDateRange})
// //   return (
// //     <div className={cn('relative', className)}>
// //       <Button
// //         id="date"
// //         variant="outline"
// //         className={cn(
// //           'w-full justify-start text-left font-normal hover:text-black',
// //           !date && 'text-muted-foreground',
// //           disabled && 'pointer-events-none opacity-50'
// //         )}
// //         onClick={() => setShowCalendar(!showCalendar)}
// //         disabled={disabled}
// //       >
// //         <CalendarIcon className="mr-2 h-4 w-4" />
// //         {initialDateRange?.from !== undefined  && date?.from ? (
// //           date.to ? (
// //             <>
// //               {format(date.from, 'LLL dd, y')} - {format(date.to, 'LLL dd, y')}
// //             </>
// //           ) : (
// //             format(date.from, 'LLL dd, y')
// //           )
// //         ) : (
// //           <span>{placeholder}</span>
// //         )}
// //       </Button>
// //       {showCalendar && (
// //         <div className="absolute right-0 z-50 mt-2 p-2 border border-gray-300 bg-background rounded shadow-lg">
// //           <Calendar
// //             initialFocus
// //             mode="range"
// //             defaultMonth={date?.from}
// //             selected={date}
// //             onSelect={handleDateSelect}
// //             numberOfMonths={numberOfMonths}
// //             disabled={ dateDisabled }
// //           />
// //           <div className="flex justify-end mt-2">
// //             <Button
// //               size="sm"
// //               className="text-black hover:text-black"
// //               variant={'outline'}
// //               onClick={() => setShowCalendar(false)}
// //             >
// //               Close
// //             </Button>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   )
// // }
