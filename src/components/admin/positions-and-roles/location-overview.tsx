import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../ui/form'
import { Card, CardHeader, CardTitle } from '../../ui/card'
import { useEffect } from 'react'
import { useStateContext } from './components/state-management/add-type-location'
import { toast } from '../../ui/use-toast'
import { useNavigate, useParams } from 'react-router-dom'
import SearchableSelect from '../../utils/searchableSelect'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
import { Textarea } from '../../ui/textarea'
import RichTextEditor from './editor-form'
import { Switch } from '../../ui/switch'
import { IPositionRequest } from '../../../app/services/position-and-role/type'
import {
  useCreatePositionMutation,
  useGetAllPositionsQuery,
  useGetPositionQuery,
  useUpdatePositionMutation,
} from '../../../app/services/position-and-role'
import { skipToken } from '@reduxjs/toolkit/query/react'

const selectionSchema = z.object({
  label: z.string(),
  ref: z.string(),
})
const formSchema = z.object({
  reportTo: selectionSchema.optional(),
  positionColor: z.string().optional(),
  is_active: z.boolean().default(false),
  adminNotes: z
    .string()
    .max(500, 'Admin notes must be 500 characters.')
    .optional(),

  jobDescription: z
    .string()
    .max(1500, 'Job description must be 1500 characters.')
    .optional(),
})

export default function LocationOverview() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { id, action } = useParams()
  const navigate = useNavigate()
  // const { currentData: position } = useGetPositionQuery(id ? { id } : {} , {refetchOnMountOrArgChange : true })
  const { currentData: position, refetch } = useGetPositionQuery(
    id ? { id } : skipToken
  )

  useEffect(() => {
    if (id) {
      refetch()
    }
  }, [id])

  const {
    currentData: allPositions,
    isLoading: getQueryLoading,
    refetch: positionsRefetch,
  } = useGetAllPositionsQuery({ created_by: loginValue.id })
  console.log({ allPositions })
  let leader_id: number = 0
  if (window.location.pathname.includes('admin')) {
    leader_id = loginValue.id
  }

  let singlePosition: z.infer<typeof selectionSchema> | undefined = undefined

  const positionOptions: Array<z.infer<typeof selectionSchema>> | undefined =
    allPositions?.response?.map((position: any) => ({
      label: position.name,
      ref: String(position.id),
    }))
  if (positionOptions) {
    singlePosition = positionOptions.find(
      (option) => option.ref === position?.response?.position?.report_to
    )
  }
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reportTo: singlePosition
        ? {
            label: singlePosition.label,
            ref: singlePosition.ref,
          }
        : undefined,
      positionColor: position?.response?.position?.position_color || '#000000', // Default to black if no color is provided
      is_active: position?.response?.position?.active || false,
      adminNotes: position?.response?.position?.admin_notes || '',
      jobDescription: position?.response?.position?.job_description || '',
    },
  })

  const { setAddLocationTypeProviderState, addLocationTypeProviderState } =
    useStateContext()
  const [createPosition] = useCreatePositionMutation()
  const [updatePosition] = useUpdatePositionMutation()
  useEffect(() => {
    if (position?.response) {
      form.reset({
        reportTo: position.response.position?.report_to
          ? {
              label: singlePosition?.label || '',
              ref: singlePosition?.ref || '',
            }
          : undefined,
        positionColor: position.response.position?.position_color || '#000000', // Default to black
        is_active: position.response.position?.active || false,
        adminNotes: position.response.position?.admin_notes || '',
        jobDescription: position.response.position?.job_description || '',
      })
    }
    if (action === 'add') {
      setAddLocationTypeProviderState((prev) => ({
        ...prev,
        name: '',
      }))
    } else {
      setAddLocationTypeProviderState((prev) => ({
        ...prev,
        name: position?.response?.position?.name || '',
      }))
      // singlePositionState.setSelectedPosition(position.response.position)
    }
  }, [position?.response, singlePosition, action, location, form])

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setAddLocationTypeProviderState((prev) => ({
      ...prev,
      isSubmitting: true,
    }))

    if (!addLocationTypeProviderState.name && action === 'add') {
      toast({
        variant: 'destructive',
        title: 'Position name is required.',
      })

      return setAddLocationTypeProviderState((prev) => ({
        ...prev,
        isSubmitting: false,
      }))
    }

    const isValid = await form.trigger()
    if (!isValid) {
      return setAddLocationTypeProviderState((prev) => ({
        ...prev,
        isSubmitting: false,
      }))
    }
    try {
      // Prepare payload
      const preparePayload = (): IPositionRequest => ({
        name: addLocationTypeProviderState.name || '',
        createdBy: leader_id,
        reportTo: values.reportTo?.ref || '',
        type: 'position',
        positionColor: values.positionColor || '',
        jobDescription: values.jobDescription || '',
        is_active: values.is_active,
        adminNotes: values.adminNotes || '',
      })

      let response
      if (action === 'add') {
        response = await createPosition(preparePayload()).unwrap()
      } else if (action === 'edit') {
        const updatePayload = { id: id ?? '', payload: preparePayload() }
        response = await updatePosition(updatePayload).unwrap()
      }

      if (response) {
        navigate('/admin/positions')
        toast({
          variant: 'success',
          title:
            action === 'add'
              ? 'Position added successfully!'
              : 'Position updated successfully!',
        })
      }
      positionsRefetch()
      form.reset()
    } catch (err: any) {
      console.error(
        `Error ${action === 'add' ? 'creating' : 'updating'} position:`,
        err
      )
      toast({
        variant: 'destructive',
        title: `Failed to ${action === 'add' ? 'add' : 'update'} position.`,
        description:
          err.message || 'An error occurred while processing the request.',
      })
    } finally {
      setAddLocationTypeProviderState((prev) => ({
        ...prev,
        isSubmitting: false,
      }))
    }
  }
  return !getQueryLoading ? (
    <div className="flex flex-col lg:flex-row justify-between w-full bg-gray-100">
      <div className="p-4 lg:w-[65%] flex flex-col gap-5">
        <div>
          <Card className="p-4">
            <CardHeader>
              <CardTitle>JOB DESCRIPTION</CardTitle>
            </CardHeader>
            <Controller
              name="jobDescription"
              control={form.control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value || ''}
                  onChange={field.onChange}
                  // maxLength={8000}
                />
              )}
            />
            {form.formState.errors.jobDescription && (
              <span className="text-red-500">
                {form.formState.errors.jobDescription.message}
              </span>
            )}
          </Card>
        </div>
      </div>
      <div className="p-4 lg:w-[35%]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="">
            <Card className="mb-4 p-4 bg-white">
              <h3 className="font-bold uppercase">Positions Settings</h3>
              <hr className="mb-3" />
              <div className="flex items-center space-x-2 mb-2">
                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          {form.getValues('is_active') ? `Active` : `Inactive`}:
                          &nbsp;
                        </FormLabel>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <SearchableSelect
                positionsRefetch={() => ({})}
                name="reportTo"
                options={positionOptions || []}
                label="Reports to"
                required={false}
                defaultValue={{ label: '', ref: '' }}
              />
              <FormField
                control={form.control}
                name="positionColor"
                render={({ field }) => (
                  <FormItem className="flex items-center my-3">
                    <FormLabel>Position Color</FormLabel>
                    <FormControl>
                      {/* <input type="color" {...field} className='ms-2 pt-1 rounded-full w-[30px] h-[30px]' /> */}
                      <input
                        type="color"
                        {...field}
                        className="
                          appearance-none
                          bg-transparent
                          w-[70px]
                          h-[30px]
                          border-none
                          cursor-pointer
                          [::-webkit-color-swatch]:rounded-full
                          [::-moz-color-swatch]:rounded-full:border-[7px]
                          outline-none
                          !mt-0
                          !mb-0
                          ms-3
                          p-0

                        "
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              ></FormField>
              <hr className="my-3 " />
              {/* <input type="color" /> */}
              <FormField
                control={form.control}
                name="adminNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admin Notes:</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter Admin Notes" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              ></FormField>
            </Card>
            <button
              type="submit"
              ref={addLocationTypeProviderState.submitButtonRef}
              className="hidden"
            >
              SUBMIT
            </button>
          </form>
        </Form>
      </div>
    </div>
  ) : (
    <div className="w-full text-2xl text-center flex flex-col gap-2">
      <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
      Loading...
    </div>
  )
}
