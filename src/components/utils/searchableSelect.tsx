'use client'

import type React from 'react'
import { useState, useEffect, useRef } from 'react'
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../ui/form'
import { useFormContext } from 'react-hook-form'
import { useCreatePositionMutation } from '../../app/services/position-and-role'
import { toast } from '../ui/use-toast'
import {
  Check,
  ChevronDown,
  Search,
  Plus,
  Save,
  X,
  Loader2,
} from 'lucide-react'
import { cn } from './cn'
import { Button } from '../ui/button'
import InputField from '../ui/forms/inputField'
import { useAppSelector } from '../../app/hooks'
import { RootState } from '../../app/store'
// import InputField from './input-field'

export interface ISearchableSelectOption {
  ref: string | number
  label: string
}

interface SearchableSelectProps {
  name: string
  defaultValue?: ISearchableSelectOption
  required?: boolean
  options: ISearchableSelectOption[]
  label?: string
  isLoading?: boolean
  placeholder?: string
  positionsRefetch?: () => void
  isAddRole?: boolean
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
  name,
  options,
  required,
  label,
  defaultValue,
  isLoading = false,
  placeholder = 'Select an option',
  positionsRefetch,
  isAddRole = false,
}) => {
  const { control, watch, setValue } = useFormContext()
  const [searchTerm, setSearchTerm] = useState('')
  const [showInput, setShowInput] = useState(false)
  const [filteredOptions, setFilteredOptions] =
    useState<ISearchableSelectOption[]>(options)
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [createPosition, { isLoading: isAdding }] = useCreatePositionMutation()

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  useEffect(() => {
    setFilteredOptions(
      options.filter((option) =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    )
  }, [searchTerm, options])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
        setSearchTerm('')
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 100)
    }
  }, [isOpen])

  const handleOptionClick = (
    onChange: any,
    option: ISearchableSelectOption
  ) => {
    onChange(option)
    setIsOpen(false)
    setSearchTerm('')
  }

  async function handleAddRole() {
    const newRole = watch('newRole')
    if (newRole.trim() === '') {
      toast({
        variant: 'destructive',
        title: 'Role name is required.',
      })
      return
    }

    try {
      await createPosition({
        name: newRole,
        createdBy: loginValue?.id,
      }).unwrap()
      toast({
        variant: 'success',
        title: 'Role added successfully!',
      })
      positionsRefetch?.()
      setValue('newRole', '')
      setShowInput(false)
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Failed to add role.',
        description: err.data?.error || 'An unexpected error occurred',
      })
    }
  }

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        return (
          <FormItem className="w-full">
            {label && (
              <FormLabel className="text-sm font-medium flex items-center">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
              </FormLabel>
            )}
            <FormControl>
              <div className="relative w-full" ref={dropdownRef}>
                <div
                  className={cn(
                    'w-full px-3 h-9 flex items-center border rounded-md cursor-pointer transition-all duration-200',
                    isOpen
                      ? 'border-blue-500 ring-2 ring-blue-100'
                      : 'border-gray-200 hover:border-gray-300',
                    isLoading && 'opacity-70 cursor-not-allowed'
                  )}
                  onClick={() => !isLoading && setIsOpen(!isOpen)}
                >
                  <div className="flex-1 truncate text-sm">
                    {isLoading ? (
                      <div className="flex items-center text-gray-500">
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        <span>Loading...</span>
                      </div>
                    ) : field.value?.label || defaultValue?.label ? (
                      <span className="text-gray-900">
                        {field.value?.label || defaultValue?.label}
                      </span>
                    ) : (
                      <span className="text-gray-400">
                        {placeholder || `Select ${label || 'an option'}`}
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 text-gray-500 transition-transform duration-200',
                      isOpen && 'transform rotate-180'
                    )}
                  />
                </div>

                {isOpen && (
                  <div className="absolute mt-1 w-full min-w-[300px] bg-white border border-gray-200 rounded-md shadow-lg z-50 overflow-hidden">
                    <div className="flex items-center h-10 px-3 border-b border-gray-100 bg-gray-50">
                      <Search className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        className="w-full bg-transparent text-sm focus:outline-none placeholder:text-gray-400"
                        placeholder="Search options..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>

                    {isAddRole && (
                      <div className="border-b border-gray-100 p-3 pt-0 bg-gray-50">
                        {!showInput ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-medium"
                            onClick={() => setShowInput(true)}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add New Role
                          </Button>
                        ) : (
                          <div className="">
                            {/* <div className="text-xs font-medium text-gray-500 mb-1">
                              Add New Role
                            </div> */}
                            <div className="flex gap-2 items-end h-20">
                              <InputField
                                control={control}
                                name="newRole"
                                label="Add New Role"
                                placeholder="Enter role name..."
                                required
                              />
                              <Button
                                type="button"
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={handleAddRole}
                                disabled={isAdding}
                              >
                                {isAdding ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Save className="h-4 w-4" />
                                )}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setShowInput(false)
                                  setValue('newRole', '')
                                }}
                                disabled={isAdding}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                      {filteredOptions.length > 0 ? (
                        <ul className="py-1">
                          {filteredOptions.map((option, i) => (
                            <li
                              key={i}
                              className={cn(
                                'px-3 py-2 flex items-center justify-between text-sm cursor-pointer transition-colors duration-150',
                                field.value?.ref === option.ref
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'text-gray-700 hover:bg-gray-50'
                              )}
                              onClick={() =>
                                handleOptionClick(field.onChange, option)
                              }
                            >
                              <span className="truncate">{option.label}</span>
                              {field.value?.ref === option.ref && (
                                <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="px-3 py-4 text-sm text-gray-500 text-center">
                          No results found.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        )
      }}
    />
  )
}

export default SearchableSelect
