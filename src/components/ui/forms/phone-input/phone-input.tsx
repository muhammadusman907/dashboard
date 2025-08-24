import { FC } from 'react'
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../../form'
import { PhoneInput } from 'react-international-phone'
import { Control } from 'react-hook-form'

interface PhoneInputFieldProps {
  name: string
  label?: string
  control: Control<any>
  required?: boolean
}

const PhoneInputField: FC<PhoneInputFieldProps> = ({
  name,
  label = 'Phone',
  control,
  required,
}) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="capitalize w-full">
          <FormLabel>
            {label}
            {required && <sup className="text-md text-red-500">*</sup>}
          </FormLabel>
          <FormControl>
            <PhoneInput
              forceDialCode={true}
              placeholder="Phone Number (e.g., (555) 123-4567)"
              inputClassName="w-full h-9 border-2"
              className="flex items-center"
              dialCodePreviewStyleProps={{
                className: '!p-5 !border-2 !border-black',
              }}
              countrySelectorStyleProps={{
                dropdownStyleProps: {
                  className: 'p-2 border-2 border-black z-[9999999]',
                },
                buttonClassName: 'p-2',
              }}
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export default PhoneInputField
