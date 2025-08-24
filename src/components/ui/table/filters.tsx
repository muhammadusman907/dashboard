import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { CalendarIcon, Check, ChevronsUpDown, Filter } from 'lucide-react'
import { cn } from '../../utils/cn'

import { Button } from '../../ui/button'
// import { Calendar } from "../../ui/calendar"
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../ui/sheet'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../../ui/command'
import { Separator } from '../../ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../ui/select'
import { Calendar } from '../../ui/calender'
import { Badge } from '../../ui/Badge'

// Define filter types
type FilterType =
  | 'text'
  | 'number'
  | 'select'
  | 'multiselect'
  | 'date'
  | 'daterange'

interface FilterOption {
  label: string
  value: string
}

interface FilterConfig {
  key: string
  label: string
  type: FilterType
  options?: FilterOption[]
}

interface FiltersProps {
  filterConfig: FilterConfig[]
  onFilterChange: (filters: Record<string, any>) => void
  initialFilters?: Record<string, any>
  setFilters: (filters: any) => void
}
const initialFiltersValues = {
  page: 0,
  start: 0,
  rows: 10,
  search: '',
}

export function TableFilters({
  filterConfig,
  onFilterChange,
  initialFilters = {},
  setFilters,
}: FiltersProps) {
  const [openFilters, setOpenFilters] = useState(false)
  const [localFilters, setLocalFilters] =
    useState<Record<string, any>>(initialFilters)
  const [activeFilterCount, setActiveFilterCount] = useState(0)

  useEffect(() => {
    const ignoredKeys = ['page', 'rows', 'start', 'search']

    const activeCount = Object.keys(localFilters).filter((key) => {
      if (ignoredKeys.includes(key)) return false

      const value = localFilters[key]
      if (Array.isArray(value)) return value.length > 0
      if (typeof value === 'object' && value !== null) {
        return Object.keys(value).length > 0
      }
      return value !== undefined && value !== null && value !== ''
    }).length

    setActiveFilterCount(activeCount)
  }, [localFilters])
  const handleFilterChange = (key: string, value: any) => {
    setLocalFilters((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const applyFilters = () => {
    onFilterChange(localFilters)
    setOpenFilters(false)
  }

  //   const resetFilters = () => {
  //     setLocalFilters({})
  //   }
  const resetFilters = () => {
    setFilters(initialFiltersValues) // Reset to initial filters instead of empty object
    setLocalFilters({})
  }
  // const removeFilter = (key: string) => {
  //   const newFilters = { ...localFilters }

  //   // For date range filters, ensure both from/to are cleared
  //   if (filterConfig.find((f) => f.key === key)?.type === 'daterange') {
  //     delete newFilters[key]
  //   } else {
  //     delete newFilters[key]
  //   }

  //   setLocalFilters(newFilters)
  // }

  // // Enhanced multiselect item removal
  // const removeMultiselectItem = (key: string, itemValue: string) => {
  //   const currentValues = localFilters[key] || []
  //   const newValues = currentValues.filter((v: string) => v !== itemValue)

  //   if (newValues.length === 0) {
  //     const newFilters = { ...localFilters }
  //     delete newFilters[key]
  //     setLocalFilters(newFilters)
  //   } else {
  //     handleFilterChange(key, newValues)
  //   }
  // }

  // // Get label for a value using the filter config
  // const getValueLabel = (key: string, value: string) => {
  //   const filter = filterConfig.find((f) => f.key === key)
  //   if (!filter?.options) return value
  //   const option = filter.options.find((o) => o.value === value)
  //   return option?.label || value
  // }

  return (
    <div className="w-fit mt-4">
      {/* Filter trigger and active filters display */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Sheet open={openFilters} onOpenChange={setOpenFilters}>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2 hover:text-black">
              <Filter className="h-4 w-4" />
              {/* Filters */}
              {activeFilterCount > 0 && (
                <Badge className="ml-1 rounded-full px-2 py-0 text-xs text-black">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-[420px] overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="text-xl">Filters</SheetTitle>
              <p className="text-sm text-muted-foreground">
                Refine your results with our advanced filters
              </p>
            </SheetHeader>
            <Separator className="my-4" />
            <div className="space-y-6 py-2">
              {filterConfig.map((filter) => (
                <div key={filter.key} className="space-y-2">
                  <Label className="text-sm font-medium">{filter.label}</Label>

                  {filter.type === 'text' && (
                    <Input
                      value={localFilters[filter.key] || ''}
                      onChange={(e) =>
                        handleFilterChange(filter.key, e.target.value)
                      }
                      placeholder={`Filter by ${filter.label.toLowerCase()}`}
                      className="w-full"
                    />
                  )}

                  {filter.type === 'number' && (
                    <Input
                      min="1"
                      type="number"
                      value={localFilters[filter.key] || ''}
                      onChange={(e) =>
                        handleFilterChange(filter.key, e.target.value)
                      }
                      placeholder={`Enter ${filter.label.toLowerCase()}`}
                      className="w-full"
                    />
                  )}

                  {filter.type === 'select' && (
                    <Select
                      value={localFilters[filter.key]}
                      onValueChange={(value) =>
                        handleFilterChange(filter.key, value)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={`Select ${filter.label.toLowerCase()}`}
                        />
                      </SelectTrigger>
                      <SelectContent className="z-[999999999]">
                        {filter.options?.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  {filter.type === 'multiselect' && (
                    <div className=" relative w-full ">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-between"
                            role="combobox"
                          >
                            <span className="truncate">
                              {localFilters[filter.key]?.length
                                ? `${localFilters[filter.key].length} selected`
                                : `Select ${filter.label.toLowerCase()}`}
                            </span>
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="max-w-full ">
                          <Command className="w-full">
                            <CommandInput
                              placeholder={`Search ${filter.label.toLowerCase()}...`}
                            />
                            <CommandList>
                              <CommandEmpty>No results found.</CommandEmpty>
                              <CommandGroup>
                                {filter.options?.map((option) => {
                                  const isSelected = localFilters[
                                    filter.key
                                  ]?.includes(option.value)
                                  return (
                                    <CommandItem
                                      key={option.value}
                                      onSelect={() => {
                                        const current =
                                          localFilters[filter.key] || []
                                        const newValues = isSelected
                                          ? current.filter(
                                              (v: string) => v !== option.value
                                            )
                                          : [...current, option.value]
                                        handleFilterChange(
                                          filter.key,
                                          newValues
                                        )
                                      }}
                                    >
                                      <div
                                        className={cn(
                                          'mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary b0',
                                          isSelected
                                            ? 'bg-primary text-primary-foreground'
                                            : 'opacity-50'
                                        )}
                                      >
                                        {isSelected && (
                                          <Check className="h-3 w-3" />
                                        )}
                                      </div>
                                      {option.label}
                                    </CommandItem>
                                  )
                                })}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>

                      {/* Selected items as tags */}
                      {/* {localFilters[filter.key]?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                                {console.log({localFilters})}
                            {localFilters[filter?.key]?.map((value: string) => (
                                <Badge 
                                key={value} 
                                variant="secondary"
                                className="flex items-center gap-1 px-2 py-1 text-black" 
                                >
                                {getValueLabel(filter.key, value)}
                                <X 
                                    className="h-3 w-3 cursor-pointer" 
                                    onClick={() => removeMultiselectItem(filter.key, value)}
                                />
                                </Badge>
                            ))}
                            </div>
                        )} */}
                    </div>
                  )}

                  {filter.type === 'date' && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !localFilters[filter.key] && 'text-muted-foreground'
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {localFilters[filter.key]
                            ? format(new Date(localFilters[filter.key]), 'PPP')
                            : `Select ${filter.label.toLowerCase()}`}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={
                            localFilters[filter.key]
                              ? new Date(localFilters[filter.key])
                              : undefined
                          }
                          onSelect={(date) =>
                            handleFilterChange(filter.key, date)
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  )}

                  {filter.type === 'daterange' && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full justify-start text-left font-normal',
                            !localFilters[filter.key] && 'text-muted-foreground'
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {localFilters[filter.key]?.from
                            ? localFilters[filter.key]?.to
                              ? `${format(new Date(localFilters[filter.key].from), 'MMM d, yyyy')} - ${format(new Date(localFilters[filter.key].to), 'MMM d, yyyy')}`
                              : format(
                                  new Date(localFilters[filter.key].from),
                                  'MMM d, yyyy'
                                )
                            : `Select ${filter.label.toLowerCase()}`}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="range"
                          selected={localFilters[filter.key]}
                          onSelect={(range) =>
                            handleFilterChange(filter.key, range)
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-6">
              <Button onClick={applyFilters} className="flex-1 text-black">
                Apply Filters
              </Button>
              <Button
                variant="outline"
                onClick={resetFilters}
                className="flex-1"
              >
                Reset
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        {/* Active filters display */}
        {/* {activeFilterCount > 0 && (
                    <div className="flex flex-wrap gap-2 items-center">
                        {Object.entries(localFilters).map(([key, value]) => {
                            if (!value || (Array.isArray(value) && value.length === 0)) return null

                            const filter = filterConfig.find(f => f.key === key)
                            if (!filter) return null

                            // Handle different filter types
                            if (filter.type === 'multiselect' && Array.isArray(value)) {
                                return value.map((v: string) => (
                                    <Badge key={`${key}-${v}`} variant="outline" className="flex items-center gap-1 py-1">
                                        <span className="font-medium">{filter.label}:</span> {getValueLabel(key, v)}
                                        <X
                                            className="h-3 w-3 ml-1 cursor-pointer"
                                            onClick={() => removeMultiselectItem(key, v)}
                                        />
                                    </Badge>
                                ))
                            }

                            if (filter.type === 'daterange' && value.from) {
                                return (
                                    <Badge key={key} variant="outline" className="flex items-center gap-1 py-1">
                                        <span className="font-medium">{filter.label}:</span>
                                        {value.to
                                            ? `${format(new Date(value.from), "MMM d")} - ${format(new Date(value.to), "MMM d")}`
                                            : format(new Date(value.from), "MMM d")}
                                        <X
                                            className="h-3 w-3 ml-1 cursor-pointer"
                                            onClick={() => removeFilter(key)}
                                        />
                                    </Badge>
                                )
                            }

                            if (filter.type === 'date' && value) {
                                return (
                                    <Badge key={key} variant="outline" className="flex items-center gap-1 py-1">
                                        <span className="font-medium">{filter.label}:</span> {format(new Date(value), "MMM d")}
                                        <X
                                            className="h-3 w-3 ml-1 cursor-pointer"
                                            onClick={() => removeFilter(key)}
                                        />
                                    </Badge>
                                )
                            }

                            if (filter.type === 'select') {
                                return (
                                    <Badge key={key} variant="outline" className="flex items-center gap-1 py-1">
                                        <span className="font-medium">{filter.label}:</span> {getValueLabel(key, value)}
                                        <X
                                            className="h-3 w-3 ml-1 cursor-pointer"
                                            onClick={() => removeFilter(key)}
                                        />
                                    </Badge>
                                )
                            }

                            return (
                                <Badge key={key} variant="outline" className="flex items-center gap-1 py-1 border-2 border-black">
                                    <span className="font-medium bg-black">{filter.label}:</span> {value}
                                    <X
                                        className="h-3 w-3 ml-1 cursor-pointer"
                                        onClick={() => removeFilter(key)}
                                    />
                                </Badge>
                            )
                        })}

                        {activeFilterCount > 1 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                onClick={resetFilters}
                            >
                                Clear all
                            </Button>
                        )}
                    </div>
                )} */}
      </div>
    </div>
  )
}
