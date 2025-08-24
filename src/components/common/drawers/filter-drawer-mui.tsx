import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import { z } from 'zod'
import MultipleSelector, { Option } from '../../ui/multipleSelector'
import { Input } from '../../ui/input'
import { FormField, FormItem, FormLabel, FormControl } from '../../ui/form'
import { Button } from '../../ui/button'
// import { MultiSelect } from '../../ui/multiselect'

type FilterDrawerProps = {
  DataFromProps: any
  FormSchema: any
  setDynamicFilters: (filters: any) => void
  dynamicFilters: any
  setFilters: (filters: any) => void
  initialFilters: any
}

export default function FilterDrawerMUI({
  DataFromProps,
  FormSchema,
  setDynamicFilters,
  dynamicFilters,
  setFilters,
  initialFilters,
}: FilterDrawerProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  type FormData = z.infer<typeof FormSchema>
  type DataProp = {
    schema: typeof FormSchema
    data: {
      label: string
      name: keyof FormData
      type: string
      dataType: string
      options?: { label: string; value: string }[]
    }[]
  }

  const DataProps: DataProp[] = DataFromProps

  console.log({ DataProps })

  const form = useForm<FormData>({
    resolver: zodResolver(FormSchema),
    defaultValues: dynamicFilters,
  })

  useEffect(() => {
    form.reset(dynamicFilters)
  }, [dynamicFilters, form])

  // const handleSearch = async (value: string, options: Option[]) => {
  //   if (!value) return options

  //   // Filter options by label (case-insensitive)
  //   const filteredOptions = options.filter((option) =>
  //     option.label.toLowerCase().includes(value.toLowerCase())
  //   )

  //   return filteredOptions
  // }

  const handleClearButton = () => {
    form.reset()
    setFilters(initialFilters)
    setDynamicFilters({
      id: '',
      workers: [],
      locations: [],
      timezone: [],
      supervisedBy: [],
      positions: [],
      emergencyRoles: [],
      course_name: [],
      categories: [],
      email: [],
      start_date: '',
      end_date: '',
      status: [],
      workerType: [],
      greenHand: [],
      emergencyContactsAdded: [],
      phoneNumberContains: '',
    })
  }

  function onSubmit(data: FormData) {
    setDynamicFilters(data)
    setIsDrawerOpen(false)
  }

  return (
    <div className="rounded-[2rem]">
      {/* Trigger Button */}
      <Button
        className="py-3 px-2 text-black rounded-sm h-8 hover:scale-105 hover:duration-200"
        onClick={() => setIsDrawerOpen(true)}
      >
        <i className="fa-solid fa-filter"></i>
      </Button>

      {/* Custom Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex rounded-[2rem] ">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black opacity-50"
            onClick={() => setIsDrawerOpen(false)}
          ></div>

          {/* Drawer Content */}
          <div
            className={`fixed top-0 right-0 h-full bg-white lg:w-1/3 shadow-lg w-full p-6 overflow-y-auto z-50 transition-transform duration-300 ${
              isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Filters</h2>
              <button
                className="text-xl"
                onClick={() => setIsDrawerOpen(false)}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <FormProvider {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <div className="grid gap-4 py-4 w-full">
                  {/* Dynamic Form Fields */}
                  {DataProps[0].data.map((item, i) => {
                    const itemName = String(item.name)
                    if (item.type === 'multiselect') {
                      return (
                        //   <Controller
                        //   key={i}
                        //   name="selectedWorkers"
                        //   control={form.control}
                        //   render={({ field }) => (
                        //     <MultiSelect
                        //       options={item.options as Option[]}
                        //       onValueChange={field.onChange}
                        //       placeholder="Select team members..."
                        //       defaultValue={item.options as Option[]}
                        //     />
                        //   )}
                        // />
                        <FormField
                          key={i}
                          control={form.control}
                          name={itemName}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{item.label}</FormLabel>
                              <FormControl>
                                <MultipleSelector
                                  hideClearAllButton={true}
                                  className="w-full p-3"
                                  value={field.value as Option[]}
                                  onChange={field.onChange}
                                  defaultOptions={item.options}
                                  // onSearch={(value) =>
                                  //   handleSearch(value, item.options || [])
                                  // }
                                  placeholder={`Select ${item.label}`}
                                  emptyIndicator={
                                    <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
                                      No results found.
                                    </p>
                                  }
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      )
                    } else if (item.type === 'select') {
                      return (
                        <FormField
                          key={i}
                          control={form.control}
                          name={itemName}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{item.label}</FormLabel>
                              <FormControl>
                                <MultipleSelector
                                  hideClearAllButton={true}
                                  className="w-full p-3"
                                  value={field?.value as Option[]}
                                  onChange={field.onChange}
                                  defaultOptions={item?.options}
                                  placeholder={`Select ${item.label}`}
                                  emptyIndicator={
                                    <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
                                      No results found.
                                    </p>
                                  }
                                />
                                {/* {console.log({item})} */}
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      )
                    } else if (item.type === 'date') {
                      return (
                        <FormField
                          key={i}
                          control={form.control}
                          name={itemName}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{item.label}</FormLabel>
                              <br />
                              <FormControl>
                                <input
                                  title={itemName}
                                  type="date"
                                  className="outline outline-1 p-4 rounded-sm outline-slate-200 w-full"
                                  value={
                                    field.value
                                      ? new Date(field.value)
                                          .toISOString()
                                          .split('T')[0] // Ensure date is properly formatted
                                      : '' // Default to empty string if no value is set
                                  }
                                  onChange={(e) => {
                                    const dateValue = e.target.value

                                    // Check if the date is valid by parsing it as a new Date object
                                    const parsedDate = new Date(dateValue)
                                    if (
                                      !isNaN(parsedDate.getTime()) &&
                                      /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
                                    ) {
                                      field.onChange(parsedDate)
                                    } else {
                                      // Optional: Display an error message or reset the field
                                      console.warn('Invalid date format')
                                      field.onChange('') // Reset to an empty value or handle as needed
                                    }
                                  }}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      )
                    } else if (item.type === 'string') {
                      return (
                        <FormField
                          key={i}
                          control={form.control}
                          name={itemName}
                          render={({ field }) => (
                            <FormItem>
                              <label htmlFor={itemName}>{item.label}</label>
                              <Input
                                title={itemName}
                                type="text"
                                placeholder={item.label}
                                className="outline outline-0 p-4 pt-8 pb-8 rounded-sm outline-slate-200 w-full"
                                {...field}
                              />
                            </FormItem>
                          )}
                        />
                      )
                    } else if (item.type === 'number') {
                      return (
                        <FormField
                          key={i}
                          control={form.control}
                          name={itemName}
                          render={({ field }) => (
                            <FormItem>
                              <label htmlFor={itemName}>{item.label}</label>
                              <Input
                                title={itemName}
                                type="number"
                                placeholder={item.label}
                                className="outline outline-0 p-4 pt-8 pb-8 rounded-sm outline-slate-200 w-full"
                                {...field}
                              />
                            </FormItem>
                          )}
                        />
                      )
                    }
                    return null
                  })}
                </div>

                {/* Footer Buttons */}
                <div className="flex justify-between">
                  <button
                    type="reset"
                    className="w-full bg-gray-300 p-2"
                    onClick={handleClearButton}
                  >
                    Clear
                  </button>
                  <button type="submit" className="w-full bg-yellow-300 p-2">
                    Submit
                  </button>
                </div>
              </form>
            </FormProvider>
          </div>
        </div>
      )}
    </div>
  )
}
