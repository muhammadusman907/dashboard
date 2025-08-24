import React, { useState } from 'react'
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../form'
import { Input } from '../input'
import { Eye, EyeOff } from 'lucide-react'

interface PasswordFieldWithToggleProps {
  control: any
  name: string
  label: string
  placeholder: string
  required?: boolean
}

const PasswordFieldWithToggle: React.FC<PasswordFieldWithToggleProps> = ({
  control,
  name,
  label,
  placeholder,
  required = false,
}) => {
  const [showPassword, setShowPassword] = useState(false)

  const togglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState)
  }

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label} {required && <span className="text-red-500 ml-0.5">*</span>}
          </FormLabel>
          <FormControl>
            <div className="relative group">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder={placeholder}
                {...field}
                className="h-9 rounded-lg border-gray-200 focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 transition-all duration-200 pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2"
                onClick={togglePasswordVisibility}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
          </FormControl>
          <FormMessage className="text-xs font-medium mt-1" />
        </FormItem>
      )}
    />
  )
}

export default PasswordFieldWithToggle
