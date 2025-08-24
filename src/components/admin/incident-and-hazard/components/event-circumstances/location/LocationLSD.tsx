import React from 'react'
import { UseFormReturn } from 'react-hook-form'
import { IncidentAndHazardSchema } from '../../../schemas/IncidentAndHazardSchema'
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../../../../../ui/form'
import { Input } from '../../../../../ui/input'
import SearchableSelect from '../../../../../utils/searchableSelect'

interface LocationLSDProps {
  form: UseFormReturn<IncidentAndHazardSchema>
}

const quarterOptions = [
  { ref: 'NW', label: 'NW' },
  { ref: 'NE', label: 'NE' },
  { ref: 'SW', label: 'SW' },
  { ref: 'SE', label: 'SE' },
  { ref: 'N', label: 'N' },
  { ref: 'E', label: 'E' },
  { ref: 'W', label: 'W' },
  { ref: 'S', label: 'S' },
]

const meridianOptions = [
  { ref: 'W1', label: 'W1' },
  { ref: 'W2', label: 'W2' },
  { ref: 'W3', label: 'W3' },
  { ref: 'W4', label: 'W4' },
  { ref: 'W5', label: 'W5' },
  { ref: 'W6', label: 'W6' },
  { ref: 'W7', label: 'W7' },
  { ref: 'E1', label: 'E1' },
]

const LocationLSD: React.FC<LocationLSDProps> = ({ form }) => {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="flex-1">
          <SearchableSelect
            positionsRefetch={() => ({})}
            name="eventCircumstances.locationDetails.details.quarter"
            options={quarterOptions}
            label="Quarter"
            required={true}
          />
        </div>
        <FormField
          control={form.control}
          name="eventCircumstances.locationDetails.details.section"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Section</FormLabel>
              <FormControl>
                <Input placeholder="Section" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="flex gap-2">
        <FormField
          control={form.control}
          name="eventCircumstances.locationDetails.details.township"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Township</FormLabel>
              <FormControl>
                <Input placeholder="Township" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="eventCircumstances.locationDetails.details.range"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Range</FormLabel>
              <FormControl>
                <Input placeholder="Range" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <SearchableSelect
        positionsRefetch={() => ({})}
        name="eventCircumstances.locationDetails.details.meridian"
        options={meridianOptions}
        label="Meridian"
        required={true}
      />
    </div>
  )
}

export default LocationLSD
