import { FC } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { Input } from '../../../../ui/input'
import { Button } from '../../../../ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../../ui/tooltip'
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from '../../../../ui/form'
import { timeZoneOptions } from '../../../../utils/helper'
import SearchableSelect from '../../../../utils/searchableSelect'
import { IncidentAndHazardSchema } from '../../schemas/IncidentAndHazardSchema'

interface CustomTimezoneSelectProps {
  form: UseFormReturn<IncidentAndHazardSchema>
}

const CustomTimezoneSelect: FC<CustomTimezoneSelectProps> = ({ form }) => {
  return (
    <div>
      {/* Time Input */}
      <FormField
        name="eventCircumstances.timeOfIncident.time"
        control={form.control}
        render={({ field }) => (
          <FormItem>
            <div className="flex items-center justify-evenly">
              {/* Hours and Minutes Selectors */}
              <div className="flex items-center gap-2">
                {/* Hours Input */}
                <FormControl>
                  <Input
                    type="number"
                    className="border-gray-300 rounded-md w-14 text-center"
                    value={field.value?.split(':')[0] || '12'}
                    onChange={(e) => {
                      const hours = e.target.value.padStart(2, '0')
                      const minutes = field.value?.split(':')[1] || '00'
                      field.onChange(`${hours}:${minutes}`)
                    }}
                  />
                </FormControl>
                <span>:</span>
                {/* Minutes Input */}
                <FormControl>
                  <Input
                    type="number"
                    className="border-gray-300 rounded-md w-14 text-center"
                    value={field.value?.split(':')[1] || '00'}
                    onChange={(e) => {
                      const hours = field.value?.split(':')[0] || '12'
                      const minutes = e.target.value?.padStart(2, '0')
                      field.onChange(`${hours}:${minutes}`)
                    }}
                  />
                </FormControl>
              </div>

              {/* AM / PM Select */}
              <div className="flex flex-col">
                <Button
                  type="button"
                  className={`text-black px-6 py-2 rounded-t-lg rounded-b-none h-max ${
                    parseInt(field.value?.split(':')[0]) >= 12
                      ? 'bg-gray-200'
                      : 'bg-yellow-300'
                  }`}
                  onClick={() => {
                    const [hours, minutes] = field.value.split(':')
                    const newHours = (parseInt(hours) % 12)
                      .toString()
                      .padStart(2, '0')
                    field.onChange(`${newHours}:${minutes}`)
                  }}
                >
                  AM
                </Button>
                <Button
                  type="button"
                  className={`text-black px-6 py-2 rounded-b-lg rounded-t-none h-max ${
                    parseInt(field.value?.split(':')[0]) >= 12
                      ? 'bg-yellow-300'
                      : 'bg-gray-200'
                  }`}
                  onClick={() => {
                    const [hours, minutes] = field.value.split(':')
                    const newHours = ((parseInt(hours) % 12) + 12)
                      .toString()
                      .padStart(2, '0')
                    field.onChange(`${newHours}:${minutes}`)
                  }}
                >
                  PM
                </Button>
              </div>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Timezone Selector */}
      <div className="mt-4">
        <SearchableSelect
          positionsRefetch={() => ({})}
          name="eventCircumstances.timeOfIncident.timezone"
          options={timeZoneOptions}
          label="Timezone:"
          required={true}
        />
      </div>
      {/* Confirmation Button */}
      {/* <div className="mt-4 flex items-center justify-center gap-4">
        <Button type="button" className="text-black hover:text-white">
          Cancel
        </Button>
        <Button type="submit" className="text-black hover:text-white">
          Set
        </Button>
      </div> */}

      {/* Warning Message */}
      <div className="mt-4 text-yellow-600 text-sm flex items-center gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <i className="fa-regular fa-circle-question cursor-pointer"></i>
            </TooltipTrigger>
            <TooltipContent className="break-words max-w-xs text-black">
              This option will send the worker an email with a link, which will
              allow them to set their password as well as verify their email.
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <p className="text-black">
          The selected time zone does not match your device time.
        </p>
      </div>
    </div>
  )
}

export default CustomTimezoneSelect
