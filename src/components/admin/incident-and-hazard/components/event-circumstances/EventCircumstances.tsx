import { FC, useEffect, useState } from 'react'
import { UseFormReturn, useWatch } from 'react-hook-form'
import {
  ELocation,
  IncidentAndHazardSchema,
} from '../../schemas/IncidentAndHazardSchema'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../../../../ui/form'
import { Textarea } from '../../../../ui/textarea'
import { Input } from '../../../../ui/input'
import Modal from '../../../../common/modals/modal'
import CustomTimezoneSelect from './CustomTimezoneSelect'
import LocationAddress from './location/LocationAddress'
import SearchableSelect from '../../../../utils/searchableSelect'
import LocationCoordinates from './location/LocationCoordinates'
import LocationLSD from './location/LocationLSD'
import EhsLocations from './location/EhsLocations'

interface EventCircumstancesProps {
  form: UseFormReturn<IncidentAndHazardSchema>
}

const LocationOptions = [
  { label: 'Address', ref: ELocation.ADDRESS },
  { label: 'Coordinates', ref: ELocation.COORDINATES },
  { label: 'LSD', ref: ELocation.LSD },
  { label: 'EHS Location', ref: ELocation.EHS_LOCATION },
]

const EventCircumstances: FC<EventCircumstancesProps> = ({ form }) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [locationRef, setLocationRef] = useState<ELocation>(ELocation.ADDRESS)

  // Use useWatch to observe changes in the location field
  const watchedLocation = useWatch({
    control: form.control,
    name: 'eventCircumstances.location.ref',
  })

  useEffect(() => {
    if (watchedLocation) {
      form.setValue('eventCircumstances.locationDetails.type', watchedLocation)
      setLocationRef(watchedLocation)
    }
  }, [watchedLocation, form])

  const closeModal = () => {
    setIsModalOpen(false)
  }

  return (
    <div className="p-4 bg-white rounded-md shadow-md border border-gray-200">
      <Form {...form}>
        <Modal isOpen={isModalOpen} onClose={closeModal}>
          <CustomTimezoneSelect form={form} />
        </Modal>
        <FormField
          control={form.control}
          name="eventCircumstances.description"
          render={({ field }) => (
            <FormItem className="mt-4">
              <FormLabel className="text-base">
                Description of Events <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <Textarea {...field} required maxLength={4000} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-2">
          <FormField
            control={form.control}
            name="eventCircumstances.dateOfIncident"
            render={({ field }) => (
              <FormItem className="mt-4">
                <FormLabel className="text-base">
                  Date of Incident <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    title="userDetails_hireDate"
                    type="date"
                    className="outline outline-1 rounded outline-slate-200 p-2"
                    value={
                      field.value instanceof Date
                        ? field.value.toISOString().split('T')[0]
                        : ''
                    }
                    onChange={(e) => {
                      const inputDate = e.target.value

                      // Check if the input date string is in the correct format (YYYY-MM-DD)
                      const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(inputDate)

                      if (isValidDate) {
                        const date = new Date(inputDate)
                        // Check if the Date object is valid
                        const isRealDate = !isNaN(date.getTime())
                        if (isRealDate) {
                          field.onChange(date)
                        }
                      }
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="eventCircumstances.timeOfIncident"
            render={({ field }) => (
              <FormItem className="mt-4">
                <FormLabel className="text-base">
                  Time of Incident <span className="text-red-500">*</span>
                </FormLabel>
                <div className="flex items-center gap-4">
                  <FormControl onClick={() => setIsModalOpen(true)}>
                    <div className="flex items-center gap-3 border-2 p-[9px] rounded">
                      <p>{field.value?.time}</p>
                      <i className="fa-solid fa-clock" />
                      <p>{field.value?.timezone?.label}</p>
                    </div>
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="space-y-3 mt-3">
          <div className="w-max">
            <SearchableSelect
              positionsRefetch={() => ({})}
              name="eventCircumstances.location"
              options={LocationOptions}
              label="Location"
              required={false}
            />
          </div>
          <div className="flex-grow">
            {locationRef === ELocation.ADDRESS && (
              <LocationAddress form={form} />
            )}
            {locationRef === ELocation.COORDINATES && (
              <LocationCoordinates form={form} />
            )}
            {locationRef === ELocation.LSD && <LocationLSD form={form} />}
            {locationRef === ELocation.EHS_LOCATION && <EhsLocations />}
          </div>
        </div>
      </Form>
    </div>
  )
}

export default EventCircumstances
