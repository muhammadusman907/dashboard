import React, { useState } from 'react'
import { Input } from '../../../../ui/input'
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../../../../ui/form'
import { Separator } from '../../../../ui/separator'

type AddressFormProps = {
  form: any
}

const AddressForm: React.FC<AddressFormProps> = ({ form }) => {
  const [suggestions, setSuggestions] = useState<any[]>([])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value
    if (input && window.google && window.google.maps) {
      const autocompleteService =
        new window.google.maps.places.AutocompleteService()
      autocompleteService.getPlacePredictions(
        { input, types: ['address'] },
        (predictions, status) => {
          if (
            status === window.google.maps.places.PlacesServiceStatus.OK &&
            predictions
          ) {
            setSuggestions(predictions)
          } else {
            setSuggestions([])
          }
        }
      )
    }
  }
  const handleSelectSuggestion = (placeId: string) => {
    if (window.google && window.google.maps) {
      const placesService = new window.google.maps.places.PlacesService(
        document.createElement('div')
      )
      placesService.getDetails({ placeId }, async (place, status) => {
        if (
          status === window.google.maps.places.PlacesServiceStatus.OK &&
          place
        ) {
          const addressObj = {
            hr_notes_address: '',
            hr_notes_city: '',
            hr_notes_province: { ref: '', label: '' },
            hr_notes_zip_code: '',
            hr_notes_country: { ref: '', label: '' },
          }

          place.address_components?.forEach((component) => {
            const type = component.types[0]
            switch (type) {
              case 'street_number':
                addressObj.hr_notes_address += component.long_name + ' '
                break
              case 'route':
                addressObj.hr_notes_address += component.long_name
                break
              case 'locality':
                addressObj.hr_notes_city = component.long_name
                break
              case 'administrative_area_level_1':
                addressObj.hr_notes_province = {
                  ref: component.short_name || '',
                  label: component.long_name || '',
                }
                break
              case 'postal_code':
                addressObj.hr_notes_zip_code = component.long_name
                break
              case 'country':
                addressObj.hr_notes_country = {
                  ref: component.short_name,
                  label: component.long_name,
                }
                break
              default:
                break
            }
          })

          // Set values and trigger validation
          form.setValue('hr_notes_address', addressObj.hr_notes_address)
          await form.trigger('hr_notes_address')

          form.setValue('hr_notes_city', addressObj.hr_notes_city)
          await form.trigger('hr_notes_city')

          form.setValue(
            'hr_notes_province',
            addressObj.hr_notes_province || { ref: '', label: '' }
          )
          await form.trigger('hr_notes_province')

          form.setValue('hr_notes_zip_code', addressObj.hr_notes_zip_code)
          await form.trigger('hr_notes_zip_code')

          form.setValue('hr_notes_country', addressObj.hr_notes_country)
          await form.trigger('hr_notes_country')

          setSuggestions([])
        }
      })
    }
  }

  return (
    <div className="address-form border-2 border-solid p-4 rounded-lg">
      <h2 className="font-semibold">Address</h2>
      <Separator className="mb-3" />
      <FormField
        control={form.control}
        name="hr_notes_address"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Address</FormLabel>
            <FormControl>
              <Input
                placeholder="Enter your address"
                {...field}
                onChange={(e) => {
                  field.onChange(e)
                  handleInputChange(e)
                }}
              />
            </FormControl>
            {suggestions.length > 0 && (
              <ul className="bg-white border border-gray-300 mt-1 rounded-lg shadow-lg">
                {suggestions.map((suggestion) => (
                  <li
                    key={suggestion.place_id}
                    className="p-2 hover:bg-gray-200 cursor-pointer"
                    onClick={() => handleSelectSuggestion(suggestion.place_id)}
                  >
                    {suggestion.description}
                  </li>
                ))}
              </ul>
            )}
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="hr_notes_city"
        render={({ field }) => (
          <FormItem>
            <FormLabel>City</FormLabel>
            <FormControl>
              <Input placeholder="City" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="hr_notes_province"
        render={({ field }) => (
          <FormItem>
            <FormLabel>State</FormLabel>
            <FormControl>
              <Input
                value={field.value.label || ''}
                onChange={(e) => {
                  field.onChange({
                    ...field.value,
                    label: e.target.value,
                  })
                }}
                placeholder="State"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="hr_notes_zipCode"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Zip Code</FormLabel>
            <FormControl>
              <Input placeholder="Zip Code" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="hr_notes_country"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Country</FormLabel>
            <FormControl>
              <Input
                value={field.value.label || ''}
                onChange={(e) => {
                  field.onChange({
                    ...field.value,
                    label: e.target.value,
                  })
                }}
                placeholder="Country"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default AddressForm
