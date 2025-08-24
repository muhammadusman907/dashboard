import React from 'react'
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../form'
import { Input } from '../input'

interface InputFieldProps {
  control: any
  name: string
  label: string
  placeholder?: string
  required?: boolean
  icon?: React.ElementType
  tabIndex?: number
}

const InputField: React.FC<InputFieldProps> = ({
  control,
  name,
  label,
  placeholder,
  required = false,
  icon: Icon, // Destructure as capitalized to render as component
  tabIndex,
}) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="w-full p-0 m-0">
          <FormLabel className="capitalize p-0">
            {label} {required && <sup className="text-md text-red-500">*</sup>}
          </FormLabel>
          <FormControl className="p-0">
            <div className="relative group">
              {Icon && (
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-200" />
              )}
              <Input
                tabIndex={tabIndex}
                placeholder={placeholder}
                {...field}
                className={`border-gray-300 h-9 rounded-lg focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 transition-all duration-200 ${
                  Icon ? 'pl-10' : ''
                }`}
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export default InputField
