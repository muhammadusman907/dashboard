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

interface LocationCoordinatesProps {
  form: UseFormReturn<IncidentAndHazardSchema>
}

const LocationCoordinates: React.FC<LocationCoordinatesProps> = ({ form }) => {
  return (
    <>
      <FormField
        control={form.control}
        name="eventCircumstances.locationDetails.details.longitude"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Longitude</FormLabel>
            <FormControl>
              <Input type="number" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="eventCircumstances.locationDetails.details.latitude"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Latitude</FormLabel>
            <FormControl>
              <Input type="number" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  )
}

export default LocationCoordinates
