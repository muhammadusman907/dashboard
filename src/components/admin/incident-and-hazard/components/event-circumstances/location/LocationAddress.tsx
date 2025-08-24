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

interface LocationAddressProps {
  form: UseFormReturn<IncidentAndHazardSchema>
}

const LocationAddress: React.FC<LocationAddressProps> = ({ form }) => {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <FormField
          control={form.control}
          name="eventCircumstances.locationDetails.details.areaName"
          render={({ field }) => (
            <FormItem className="flex-2">
              <FormLabel>Area Name</FormLabel>
              <FormControl>
                <Input placeholder="Area Name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="eventCircumstances.locationDetails.details.address"
          render={({ field }) => (
            <FormItem className="flex-2">
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Input placeholder="Address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="eventCircumstances.locationDetails.details.city"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>City</FormLabel>
              <FormControl>
                <Input placeholder="City" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <div className="flex gap-2">
        <FormField
          control={form.control}
          name="eventCircumstances.locationDetails.details.provinceOrState"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Province/State</FormLabel>
              <FormControl>
                <Input placeholder="Province/State" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="eventCircumstances.locationDetails.details.country"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Country</FormLabel>
              <FormControl>
                <Input placeholder="Country" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <FormField
        control={form.control}
        name="eventCircumstances.locationDetails.details.postalCode"
        render={({ field }) => (
          <FormItem className="w-full">
            <FormLabel>Postal Code</FormLabel>
            <FormControl>
              <Input placeholder="Postal Code" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default LocationAddress
