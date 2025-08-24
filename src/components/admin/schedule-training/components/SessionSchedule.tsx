import { FC } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { ScheduleTrainingFormValues } from '../schemas/ScheduleTrainingSchema'
import { FormField, FormItem, FormControl, FormMessage } from '../../../ui/form'
import { Input } from '../../../ui/input'
import { Label } from '../../../ui/label'
import { Separator } from '../../../ui/separator'
import { Textarea } from '../../../ui/textarea'

interface SessionScheduleProps {
  fields: any[]
  form: UseFormReturn<ScheduleTrainingFormValues>
  remove: (index: number) => void
}

// Helper function to format a date object correctly for the `datetime-local` input field
const formatDateForInput = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16)

const SessionSchedule: FC<SessionScheduleProps> = ({
  fields,
  form,
  remove,
}) => {
  const currentDateTime = new Date()

  return (
    <div className="flex justify-start flex-wrap gap-3">
      {fields.map((field, index: number) => (
        <div
          key={field.id}
          className="space-y-4 border rounded-lg p-4 bg-white w-[280px]"
        >
          <div className="flex gap-2 justify-between items-center">
            <Label>Session {index + 1}</Label>
            <div className="relative">
              <i
                className="fa-solid fa-ellipsis-vertical cursor-pointer"
                onClick={() => {
                  const menu = document.getElementById(`menu-${index}`)
                  if (menu) menu.classList.toggle('hidden')
                }}
              />
              <div
                id={`menu-${index}`}
                className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg hidden"
              >
                <div
                  className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer flex items-center"
                  onClick={() => remove(index)}
                >
                  <i className="fa-solid fa-trash-can text-red-500 mr-2" />
                  Remove Session
                </div>
              </div>
            </div>
          </div>
          <Separator />

          {/* Start Date Input */}
          <FormField
            control={form.control}
            name={`sessions.${index}.startDateTime`}
            render={({ field }) => (
              <FormItem className="flex flex-col gap-1">
                <Label htmlFor="startDateTime">Start Date</Label>
                <FormControl>
                  <Input
                    title="startDateTime"
                    type="datetime-local"
                    min={formatDateForInput(currentDateTime)}
                    value={
                      field.value
                        ? formatDateForInput(new Date(field.value))
                        : ''
                    }
                    onChange={(e) => {
                      const inputDate = new Date(e.target.value)
                      if (
                        !isNaN(inputDate.getTime()) &&
                        inputDate > currentDateTime
                      ) {
                        field.onChange(inputDate)
                        const endDate = form.getValues(
                          `sessions.${index}.endDateTime`
                        )
                        if (endDate && new Date(endDate) <= inputDate) {
                          form.setValue(
                            `sessions.${index}.endDateTime`,
                            new Date(inputDate.getTime() + 3600000) // Set 1 hour after start date
                          )
                        }
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* End Date Input */}
          <FormField
            control={form.control}
            name={`sessions.${index}.endDateTime`}
            render={({ field }) => (
              <FormItem className="flex flex-col gap-1">
                <Label htmlFor="endDateTime">End Date</Label>
                <FormControl>
                  <Input
                    title="endDateTime"
                    type="datetime-local"
                    min={
                      form.getValues(`sessions.${index}.startDateTime`)
                        ? formatDateForInput(
                            new Date(
                              form.getValues(`sessions.${index}.startDateTime`)
                            )
                          )
                        : ''
                    }
                    value={
                      field.value
                        ? formatDateForInput(new Date(field.value))
                        : ''
                    }
                    onChange={(e) => {
                      const inputDate = new Date(e.target.value)
                      const startDate = new Date(
                        form.getValues(`sessions.${index}.startDateTime`)
                      )

                      if (
                        !isNaN(inputDate.getTime()) &&
                        startDate &&
                        inputDate > startDate
                      ) {
                        field.onChange(inputDate)
                      } else if (startDate) {
                        field.onChange(new Date(startDate.getTime() + 3600000)) // Set to 1 hour after start date
                        form.setError(`sessions.${index}.endDateTime`, {
                          type: 'manual',
                          message: 'End date must be after start date',
                        })
                        // Clear the error after 3 seconds
                        setTimeout(() => {
                          form.clearErrors(`sessions.${index}.endDateTime`)
                        }, 3000)
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Notes Input */}
          <FormField
            control={form.control}
            name={`sessions.${index}.notes`}
            render={({ field }) => (
              <FormItem>
                <Label>Notes</Label>
                <FormControl>
                  <Textarea
                    placeholder="Notes (max 250 characters)"
                    {...field}
                    maxLength={250}
                    className="resize-none min-h-[40px] h-auto overflow-hidden"
                    rows={1}
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement
                      target.style.height = 'auto'
                      target.style.height = `${target.scrollHeight}px`
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      ))}
    </div>
  )
}

export default SessionSchedule
