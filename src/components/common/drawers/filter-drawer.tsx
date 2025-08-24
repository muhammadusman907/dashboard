import { Button } from '../../ui/button'
import { Label } from '../../ui/label'
import { Separator } from '../../ui/separator'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from '../../ui/form'
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../ui/sheet'

import MultipleSelector, { Option } from '../../ui/multipleSelector'
import { useEffect } from 'react'
import { Input } from '../../ui/input'
import { MultiSelect } from '../../ui/multiselect'

const SHEET_SIDES = ['top', 'right', 'bottom', 'left'] as const

type FilterDrawer = (typeof SHEET_SIDES)[number]

export function FilterDrawer({
  DataFromProps,
  FormSchema,
  setDynamicFilters,
  dynamicFilters,
  setFilters,
  initialFilters,
}: any) {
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

  // const [openProps, setOpenProps] = useState<boolean>()

  const form = useForm<FormData>({
    resolver: zodResolver(FormSchema),
  })

  useEffect(() => {
    form.reset(dynamicFilters)
  }, [dynamicFilters, form])

  function onSubmit(data: FormData) {
    setDynamicFilters(data)
    // toast({
    //   title: 'You submitted the following values:',
    //   description: (
    //     <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
    //       <code className="text-white">{JSON.stringify(data, null, 2)}</code>
    //     </pre>
    //   ),
    // })
  }

  const handleClearButton = () => {
    console.log('Filters Cleared')
    form.reset()
    // refetch()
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

  return (
    // <div className="grid grid-cols-2 gap-2 z-[100]">
    <div
      className="flex flex-row justify-between gap-2 z-[100]"
      // onClick={() => setOpenProps(false)}
    >
      <Sheet key={'right'}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            className={`ml-2 w-fit p-2 px-3 text-white bg-yellow-300  disabled:pointer-events-auto disabled:cursor-not-allowed hover:bg-gray-400 `}
          >
            <i className="fa-solid fa-filter"></i>
          </Button>
        </SheetTrigger>

        <SheetContent
          side="right"
          className="overflow-y-auto "
          aria-disabled={false}
        >
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="w-2/3 space-y-6 "
            >
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <Separator className="w-[300px]" />
              </SheetHeader>

              <div className="grid gap-4 py-4 w-full ">
                {DataProps[0].data.map((item, i) => {
                  const itemName = String(item.name)
                  if (item.type === 'multiselect') {
                    return (
                      <Controller
                        key={i}
                        name="selectedWorkers"
                        control={form.control}
                        render={({ field }) => (
                          <MultiSelect
                            options={field.value as Option[]}
                            onValueChange={field.onChange}
                            placeholder="Select team members..."
                            defaultValue={
                              field.value?.map(
                                (v: { value: string }) => v.value
                              ) || []
                            }
                          />
                        )}
                      />
                      // <FormField
                      //   key={i}
                      //   control={form.control}
                      //   name={itemName}
                      //   render={({ field }) => (
                      //     <FormItem>
                      //       <FormLabel className="flex flex-row justify-between">
                      //         {item.label}
                      //       </FormLabel>
                      //       <FormControl>
                      //         <MultipleSelector
                      //           hideClearAllButton={true}
                      //           className="w-[300px] p-3"
                      //           {...field}
                      //           value={field.value as Option[]}
                      //           onChange={field.onChange}
                      //           defaultOptions={item.options}
                      //           placeholder={`Select ${item.label}`}
                      //           emptyIndicator={
                      //             <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
                      //               no results found.
                      //             </p>
                      //           }
                      //         />
                      //       </FormControl>
                      //     </FormItem>
                      //   )}
                      // />
                    )
                  } else if (item.type === 'select') {
                    return (
                      <FormField
                        key={i}
                        control={form.control}
                        name={itemName}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex flex-row justify-between">
                              {item.label}
                            </FormLabel>
                            <FormControl>
                              <MultipleSelector
                                hideClearAllButton={true}
                                className="w-[300px] p-3"
                                {...field}
                                value={field.value as Option[]}
                                onChange={field.onChange}
                                defaultOptions={item.options}
                                placeholder={`Select ${item.label}`}
                                emptyIndicator={
                                  <p className="text-center text-lg leading-10 text-gray-600 dark:text-gray-400">
                                    no results found.
                                  </p>
                                }
                                // onSearch={(e) => {
                                //   const filteredOptions = item?.options?.filter(
                                //     (option) =>
                                //       option.label
                                //         .toLowerCase()
                                //         .includes(e.toLowerCase())
                                //   )

                                //   return new Promise((resolve) => {
                                //     setTimeout(() => {
                                //       resolve(filteredOptions)
                                //     }, 500) // Simulate a delay for fetching data
                                //   })
                                // }}
                              />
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
                          <FormItem className="flex flex-col">
                            <div className="flex flex-col items-start justify-start gap-2">
                              <Label htmlFor={itemName} className="text-right">
                                {item.label}
                              </Label>
                              <input
                                title={itemName}
                                type="date"
                                className="outline outline-1  p-4 rounded-sm outline-slate-200 w-[300px]"
                                value={
                                  field.value instanceof Date
                                    ? field.value.toISOString().split('T')[0]
                                    : ''
                                }
                                onChange={(e) =>
                                  field.onChange(new Date(e.target.value))
                                }
                              />
                            </div>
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
                          <FormItem className="flex flex-col ">
                            <div className="flex flex-col items-start justify-start gap-2">
                              <Label htmlFor={itemName} className="text-right">
                                {item.label}
                              </Label>
                              <Input
                                title={itemName}
                                type="text"
                                placeholder="#"
                                className="outline outline-1 p-4 rounded-sm outline-slate-200 w-[300px]"
                                {...field}
                              />
                            </div>
                          </FormItem>
                        )}
                      />
                    )
                  }
                  return null
                })}
              </div>
              <SheetFooter className="w-[300px]">
                {/* <SheetClose asChild className="w-[100%]"> */}
                <Button
                  className="w-full text-black bg-gray-300"
                  type="reset"
                  onClick={handleClearButton}
                >
                  Clear
                </Button>
                {/* </SheetClose> */}
                <Button className="w-full text-black" type="submit">
                  Submit
                </Button>
              </SheetFooter>
            </form>
          </Form>
        </SheetContent>
      </Sheet>
      {/* ))} */}
    </div>
  )
}
