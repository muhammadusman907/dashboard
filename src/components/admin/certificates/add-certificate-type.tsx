import { z } from 'zod'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../ui/form'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../ui/tooltip'
import { Checkbox } from '../../ui/checkbox'
import { RadioGroup, RadioGroupItem } from '../../ui/radio-group'
import { Switch } from '../../ui/switch'
import { Separator } from '@radix-ui/react-select'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '../../ui/input'
import SearchableSelect from '../../utils/searchableSelect'
import Modal from '../../common/modals/modal'
import { useEffect, useState } from 'react'
import { Button } from '../../ui/button'
import { useStateContext } from './add-type-state-context'
import {
  useAddCertificateTypeMutation,
  useLazyGetCertificateTypeForUserQuery,
  useUpdateCertificateTypeMutation,
} from '../../../app/services/certificates'
import { toast } from '../../ui/use-toast'
import { errorMessageHandling, isValidImageType } from '../../utils/helper'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
import { useNavigate, useParams } from 'react-router-dom'
import { useCoursesQuery } from '../../../app/services/courses'
import { FileInput } from '../../ui/forms/file-inputs'
import {
  uploadCognitoImage,
  uploadCognitoFile,
} from '../../utils/lib/s3Service'
import { DefaultYesNoEnum, YesNoEnum } from '../../../app/types'
import { ScrollArea } from '../../ui/scroll-area'

// Col-1 Schemas

// const selectionSchema = z.object({
//   label: z.string(),
//   ref: z.string(),
// })

// const suggestedExpirySchema = z
//   .object(
//     {
//       value: z.boolean(),
//       days: z.number().optional(),
//     },
//     {
//       required_error: 'You need to select a Suggested Expiry type.',
//     }
//   )
//   .refine(
//     (data) => {
//       if (
//         (data.value && (data?.days as number) < 1) ||
//         (data?.days as number) > 36
//       )
//         return false
//       return true
//     },
//     {
//       message: 'Expiry interval must be between 1 and 36 days',
//       path: ['days'], // path of error
//     }
//   )

// const certificateAndEHSConnectionSchema = z
//   .object({
//     value: z.boolean(),
//     certificateRef: selectionSchema,
//   })
//   .refine(
//     (data) => {
//       if (data.value && !data?.certificateRef?.ref) return false
//       return true
//     },
//     {
//       message: "certificate reference is required if 'YES' is selected",
//       path: ['certificateRef'],
//     }
//   )

// // Col-2 Schemas

// const trainingProviderSchema = z
//   .object({
//     share: z.boolean().default(false),
//     institute: z.string().optional(),
//     webURL: z.string().optional(),
//     contactNo: z.string().optional(),
//     blanketPurchaseOrder: z.string().optional(),
//     estimateLength: z.string().optional(),
//     specialInstructions: z.string().max(500).optional(),
//   })
//   .optional()

// const fileAbleVersionSchema = z
//   .object({
//     attachment: z
//       .object({
//         link: z.object({ title: z.string(), url: z.string() }).optional(),
//         file: z.string().optional(),
//       })
//       .optional(),

//     availableToWorkers: z.boolean().default(false),
//     instructions: z.string().max(1000).optional(),
//   })
//   .refine(
//     (data) => {
//       if (data.availableToWorkers && !data.instructions) {
//         return false
//       }
//       return true
//     },
//     {
//       message: "Instructions are required if 'availableToWorkers' is Selected",
//       path: ['instructions'], // path of error
//     }
//   )
const AddCertificateTypeSchema = z.object({
  id: z.number().optional(),
  name: z.string(),
  is_active: z.boolean().default(false),
  category_id: z
    .object({
      ref: z.string(),
      label: z.string(),
    })
    .nullable()
    .optional(),
  certificate_contractor: z.boolean().optional(),
  certificate_employee: z.boolean().optional(),
  expiry_value: z.boolean().optional().default(true),
  expiry_days: z.number().optional().default(36),

  auto_approve_submission: z
    .nativeEnum(YesNoEnum, {
      required_error: 'You need to select a autoApproveSubmission type.',
    })
    .optional(),

  worker_multiple_pending_submissions: z
    .nativeEnum(YesNoEnum, {
      required_error:
        'You need to select a workerMultiplePendingSubmissions type.',
    })
    .optional(),

  inactive_worker_expiry: z
    .nativeEnum(YesNoEnum, {
      required_error: 'You need to select a inactiveWorkerExpiry type.',
    })
    .optional(),

  expiry_date_required: z
    .nativeEnum(DefaultYesNoEnum, {
      required_error: 'You need to select a expiryDateRequiredField type.',
    })
    .optional(),

  certificate_number_required: z
    .nativeEnum(DefaultYesNoEnum, {
      required_error: 'You need to select a expiryDateRequiredField type.',
    })
    .optional(),

  certificate_ehs_value: z.boolean(),
  certificate_ehs_connection: z
    .object({
      label: z.string(),
      ref: z.string(),
    })
    .optional(),
  training_provider_share: z.boolean().optional(),
  training_provider_institute: z.string().optional(),
  training_provider_url: z.string().nullable().optional(),
  training_provider_contact: z.string().optional(),
  training_provider_blanket_purchase_order: z.string().optional(),
  training_provider_estimate_length: z.string().optional(),
  training_provider_special_instructions: z.string().max(500).optional(),
  attachment: z
    .object({
      attachment_title: z.string().optional(),
      attachment_url: z.string().optional(),
    })
    .optional(),
  is_available_workers: z.boolean().optional(),
  instructions: z.string().optional(),
  created_by: z.number(),
})

// Form Default Values
const initialFormValues: z.infer<typeof AddCertificateTypeSchema> = {
  name: '',
  is_active: true,
  certificate_employee: true,
  certificate_contractor: true,
  expiry_value: false,
  expiry_days: 36,
  auto_approve_submission: YesNoEnum.YES,
  worker_multiple_pending_submissions: YesNoEnum.YES,
  inactive_worker_expiry: YesNoEnum.YES,
  expiry_date_required: DefaultYesNoEnum.NO,
  certificate_number_required: DefaultYesNoEnum.NO,
  certificate_ehs_value: false,
  certificate_ehs_connection: { ref: '', label: '' },
  training_provider_share: false,
  training_provider_institute: '',
  training_provider_url: '',
  training_provider_contact: '',
  training_provider_blanket_purchase_order: '',
  training_provider_estimate_length: '',
  training_provider_special_instructions: '',
  attachment: {
    attachment_title: '',
    attachment_url: '',
  },
  is_available_workers: false,
  instructions: '',
  created_by: 0,
}

const AddCertificateType = () => {
  const { id, action } = useParams()
  const { value: loginValue }: any = useAppSelector(
    (state: RootState) => state.login
  )
  const [options, setOptions] = useState([])
  const [certificateRefOptions, setCertificateRefOptions] = useState([])
  const navigator = useNavigate()

  const [addCertificateTypeMutation] = useAddCertificateTypeMutation()
  const [updateCertificateTypeMutation] = useUpdateCertificateTypeMutation()

  const form = useForm<z.infer<typeof AddCertificateTypeSchema>>({
    resolver: zodResolver(AddCertificateTypeSchema),
    defaultValues: initialFormValues,
  })
  const {
    // control,
    watch,
    // register,
    setValue,
    // getValues,
    handleSubmit,
    clearErrors,
    reset,
    formState: { errors },
  } = form
  const watcher = watch()

  const handleCheckboxChange = (
    field: 'certificate_employee' | 'certificate_contractor',
    value: boolean
  ) => {
    if (field === 'certificate_employee') {
      // When trying to set `certificate_employee` to false, ensure `certificate_contractor` is true
      if (!value && !watcher.certificate_contractor) {
        setValue('certificate_contractor', true)
      }
    } else if (field === 'certificate_contractor') {
      // When trying to set `certificate_contractor` to false, ensure `certificate_employee` is true
      if (!value && !watcher.certificate_employee) {
        setValue('certificate_employee', true)
      }
    }

    setValue(field, value)
  }

  // APi
  const { currentData, isLoading }: any = useCoursesQuery(
    {
      user_id: loginValue?.id,
      first: 0,
      rows: 1000000,
      created_by: loginValue?.created_by,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  useEffect(() => {
    if (currentData?.response?.data) {
      const certificateOptions = currentData?.response?.data.map((_: any) => ({
        ref: String(_.id),
        label: _.name,
        custom_course: _.custom_course_assignment_id ? true : false,
      }))
      setOptions(
        certificateOptions.filter(
          (course: any) => course.custom_course == false
        )
      )
      setCertificateRefOptions(
        certificateOptions.filter((course: any) => course.custom_course == true)
      )
    }
  }, [currentData?.response])

  const [trigger, { data: queryData, isLoading: queryLoading }] =
    useLazyGetCertificateTypeForUserQuery()

  const {
    addCertificateTypeProviderState,
    setAddCertificateTypeProviderState,
  } = useStateContext()
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    if (id && !isNaN(Number(id))) {
      trigger({
        id: Number(id),
      })
    }
  }, [id, trigger])

  useEffect(() => {
    if (!queryLoading && queryData) {
      const obj: z.infer<typeof AddCertificateTypeSchema> = {
        ...queryData.response,
        created_by: loginValue.id,
        category_id: options.filter(
          (item: any) => item?.ref == queryData.response.category_id
        )[0],
        certificate_ehs_connection: certificateRefOptions.filter(
          (item: any) =>
            item?.ref == queryData.response.certificate_ehs_connection
        )[0],
      }

      reset(obj)
      setAddCertificateTypeProviderState((prev) => ({
        ...prev,
        name: obj.name,
      }))
    }
  }, [queryData, queryLoading])

  const uploadOnS3Handler = async (originalFile: any) => {
    if (originalFile?.name) {
      const isImage = isValidImageType(originalFile?.type)

      let response
      if (isImage) {
        response = await uploadCognitoImage(originalFile)
      } else {
        response = await uploadCognitoFile(originalFile, String(loginValue.id))
      }
      // const response = await uploadFile(optimizeFile);
      if (!response.success) return //console.log('response.message', response.message)

      const fileSource = {
        picture: '',
        file: '',
      }
      if (isImage) {
        fileSource.picture = response?.data as string
      } else {
        fileSource.file = response?.data as string
      }

      return fileSource
    } else {
      return //console.log('Please Select File')
    }
  }

  const onSubmit = async (values: z.infer<typeof AddCertificateTypeSchema>) => {
    setAddCertificateTypeProviderState((prev) => ({
      ...prev,
      isSubmitting: true,
    }))

    if (!addCertificateTypeProviderState.name && action == 'add') {
      toast({
        variant: 'destructive',
        title: 'Certificate name is required.',
      })
      return setAddCertificateTypeProviderState((prev) => ({
        ...prev,
        isSubmitting: false,
      }))
    }
    const isValid = await form.trigger()

    if (!isValid) {
      return setAddCertificateTypeProviderState((prev) => ({
        ...prev,
        isSubmitting: false,
      }))
    }
    if (
      values?.attachment &&
      values?.attachment.attachment_url !== '' &&
      optimizeFile
    ) {
      const source = await uploadOnS3Handler(optimizeFile)
      setValue('attachment.attachment_url', source?.file)
    }

    const obj = {
      ...values,
      name: addCertificateTypeProviderState.name,
      ...values.attachment,
      category_id: values?.category_id?.ref,
      certificate_ehs_connection: String(
        values?.certificate_ehs_connection?.ref
      ),
      created_by: loginValue.id,
    }

    delete obj.attachment

    if (action == 'add' && !id) {
      console.log({ obj }, 'add')
      await addCertificateTypeMutation(obj)
        .unwrap()
        .then((_) => {
          toast({
            variant: 'success',
            title: _.response,
          })
          navigator('/admin/certificates')
        })
        .catch((e) => {
          toast({
            variant: 'destructive',
            title: errorMessageHandling(e),
          })
        })
    } else {
      await updateCertificateTypeMutation({ id: Number(id), ...obj })
        .unwrap()
        .then((_) => {
          toast({
            variant: 'success',
            title: _.response,
          })
          navigator('/admin/certificates')
        })
        .catch((e) => {
          toast({
            variant: 'destructive',
            title: errorMessageHandling(e),
          })
        })
    }

    setAddCertificateTypeProviderState((prev) => ({
      ...prev,
      isSubmitting: false,
    }))
  }

  const [optimizeFile, setOptimizeFile] = useState<File | null>(null)

  async function fileHandler(originalFile: File) {
    setOptimizeFile(originalFile)
  }

  const closeModal = () => {
    clearErrors()
    setIsModalOpen(false)
  }

  console.log({ watcher, errors, action })

  return (
    <>
      {isLoading || queryLoading ? (
        <div className="w-full text-2xl text-center flex flex-col gap-2">
          <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
          Loading...
        </div>
      ) : (
        <ScrollArea className="h-[650px]">
          <div className="card w-full flex flex-col border-2 ">
            <div className="relative bg-white rounded-lg text-text w-full flex flex-col items-center justify-between">
              <Form {...form}>
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="relative w-full justify-center items-start flex flex-col  "
                >
                  <div className="text-start flex items-center justify-between w-full font-medium mb-2">
                    <h1>Certificate Settings</h1>
                    <Button
                      className="bg-yellow-300 text-black"
                      type="button"
                      onClick={() => {
                        reset(initialFormValues)
                        setAddCertificateTypeProviderState((prev) => ({
                          ...prev,
                          name: '',
                        }))
                      }}
                    >
                      ↺ Reset to default
                    </Button>
                  </div>
                  <button
                    type="submit"
                    ref={addCertificateTypeProviderState.submitButtonRef}
                    className="hidden"
                  >
                    SUBMIT
                  </button>
                  <div className="relative w-full justify-center items-start flex flex-col md:flex-row gap-4">
                    {/* First Col */}
                    <div className="flex-1 md:basis-9/12 flex flex-col gap-4 border border-gray-300 rounded-md p-4">
                      <div className="flex items-center space-x-2">
                        <FormField
                          control={form.control}
                          name="is_active"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  {form.getValues('is_active')
                                    ? `Active`
                                    : `Inactive`}
                                  : &nbsp;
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
                      {/* // certificate applies too */}
                      <div className="flex flex-col  items-start justify-center space-x-2">
                        <div className="mb-2">
                          <label className="font-semibold text-sm">
                            This certificate applies to:
                          </label>
                          <sup className="text-md text-red-500">&nbsp;*</sup>
                        </div>
                        <div className="flex flex-row items-center gap-3 cursor-pointer">
                          <Checkbox
                            id={'certificate_employee'}
                            checked={watcher.certificate_employee}
                            onCheckedChange={(value: boolean) =>
                              handleCheckboxChange(
                                'certificate_employee',
                                value
                              )
                            }
                          />
                          <label
                            htmlFor="certificate_employee"
                            className="font-normal text-sm cursor-pointer"
                          >
                            Employees
                          </label>
                        </div>
                        <div className="flex flex-row items-center gap-3 cursor-pointer">
                          <Checkbox
                            id={'certificate_contractor'}
                            checked={watcher.certificate_contractor}
                            onCheckedChange={(value: boolean) =>
                              handleCheckboxChange(
                                'certificate_contractor',
                                value
                              )
                            }
                          />
                          <label
                            htmlFor="certificate_contractor"
                            className="font-normal text-sm cursor-pointer"
                          >
                            Contractor
                          </label>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FormField
                          control={form.control}
                          name="expiry_value"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>
                                Is there a suggested expiry interval of this
                                certificate?
                              </FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={(value) =>
                                    field.onChange(value === 'YES')
                                  }
                                  defaultValue={field.value ? 'YES' : 'NO'}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="YES" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Yes
                                    </FormLabel>
                                    {field.value && (
                                      <FormField
                                        control={form.control}
                                        name="expiry_days"
                                        render={({ field }) => (
                                          <FormItem className="flex space-x-3">
                                            <FormControl>
                                              <Input
                                                type="number"
                                                value={field.value ?? ''}
                                                className="w-20 h-8"
                                                onChange={(e) => {
                                                  const value = Number(
                                                    e.target.value
                                                  )
                                                  if (
                                                    value >= 0 &&
                                                    value <= 1000
                                                  ) {
                                                    field.onChange(value)
                                                  }
                                                }}
                                              />
                                            </FormControl>
                                            <FormLabel>
                                              Months
                                              <sup className="text-md text-red-500">
                                                &nbsp;*
                                              </sup>
                                            </FormLabel>
                                            <FormMessage />
                                          </FormItem>
                                        )}
                                      />
                                    )}
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="NO" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      No
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <FormField
                          control={form.control}
                          name="auto_approve_submission"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>Auto Approve Submissions?</FormLabel>
                              <FormDescription>
                                This will automatically approve certificates
                                upon submission
                              </FormDescription>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  value={field.value}
                                  className="flex flex-col space-y-1 "
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0 ">
                                    <FormControl>
                                      <RadioGroupItem value="YES" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Yes
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="NO" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      No
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <FormField
                          control={form.control}
                          name="worker_multiple_pending_submissions"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>
                                Allow workers to have multiple pending
                                submissions?
                              </FormLabel>
                              <FormDescription>
                                When disabled, workers can only have one pending
                                submission for this certificate type. The
                                certificate must be approved or rejected before
                                the worker can submit another. A pending
                                submission can always be edited by the worker
                                before they are reviewed.
                              </FormDescription>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  value={field.value}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="YES" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Yes
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="NO" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      No
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <FormField
                          control={form.control}
                          name="inactive_worker_expiry"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>
                                Flag as expired when a worker is made inactive?
                              </FormLabel>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  value={field.value}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="YES" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Yes
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="NO" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      No
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <FormField
                          control={form.control}
                          name="expiry_date_required"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>
                                Make the expiry date a required field?
                              </FormLabel>
                              <FormDescription>
                                When enabled, workers will be required to enter
                                an expiry date when completing a submission.
                              </FormDescription>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  value={field.value}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="DEFAULT" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Default
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="YES" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Yes
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="NO" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      No
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <FormField
                          control={form.control}
                          name="certificate_number_required"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>
                                Make certificate number a required field?
                              </FormLabel>
                              <FormDescription>
                                When enabled, workers will be required to enter
                                a certificate number when completing a
                                submission.
                              </FormDescription>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  value={field.value}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="DEFAULT" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Default
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="YES" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Yes
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="NO" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      No
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <FormField
                          control={form.control}
                          name="certificate_ehs_value"
                          render={({ field }) => (
                            <FormItem className="space-y-3">
                              <FormLabel>
                                Is there a connection between this certificate
                                and a EHS online training course?
                              </FormLabel>
                              <FormDescription>
                                Connecting a certificate to a course will allow
                                for future compliance changes to be copied. An
                                approved certificate will automatically mark the
                                linked course as complete, and completing the
                                course will generate an approved certificate.
                                <br />
                                <br />
                                Connecting a certificate to a course will also
                                disable the expire date and certificate number
                                required settings, as this information will be
                                drawn from the selected training course.
                              </FormDescription>
                              <FormControl>
                                <RadioGroup
                                  onValueChange={(value) => {
                                    field.onChange(value === 'YES')
                                    if (value == 'NO') {
                                      setValue('certificate_ehs_connection', {
                                        ref: '',
                                        label: '',
                                      })
                                    }
                                  }}
                                  value={field.value ? 'YES' : 'NO'}
                                  className="flex flex-col space-y-1"
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="YES" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Yes
                                    </FormLabel>
                                    {field.value && (
                                      <FormProvider {...form}>
                                        <form>
                                          <SearchableSelect
                                            name="certificate_ehs_connection"
                                            options={certificateRefOptions}
                                            // label="Select a certificate"
                                            defaultValue={
                                              certificateRefOptions.filter(
                                                (item: any) =>
                                                  item.ref ==
                                                  watcher?.certificate_ehs_connection
                                              )[0]
                                            }
                                          />
                                        </form>
                                      </FormProvider>
                                    )}
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="NO" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      No
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Second Col */}
                    <div className="flex-1 md:basis-6/12 flex flex-col gap-4">
                      <div className=" flex flex-col gap-2">
                        <div>
                          <FormField
                            control={form.control}
                            name="training_provider_institute"
                            render={({ field }) => (
                              <FormItem className="border border-gray-300 rounded-md p-4">
                                <div className="flex justify-between items-center mb-4">
                                  <FormLabel className="text-base">
                                    Recommended Training Provider
                                  </FormLabel>
                                  <div className="flex flex-row items-center space-x-3">
                                    <FormDescription className="text-base">
                                      Share
                                    </FormDescription>
                                    <FormField
                                      control={form.control}
                                      name="training_provider_share"
                                      render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between">
                                          <FormControl>
                                            <Switch
                                              checked={field.value}
                                              onCheckedChange={field.onChange}
                                            />
                                          </FormControl>
                                        </FormItem>
                                      )}
                                    />
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <i className="fa-regular fa-circle-question cursor-pointer"></i>
                                        </TooltipTrigger>
                                        <TooltipContent className="break-words max-w-xs">
                                          <p>
                                            Workers will see the information
                                            entered below so they know how to
                                            make appropriate arrangements for
                                            the training with the provider.
                                          </p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  </div>
                                </div>
                                <Separator className=" border mb-4" />
                                <FormLabel className="text-base">
                                  Institute Name
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Enter Institute Name"
                                    {...field}
                                  />
                                </FormControl>
                                <FormField
                                  control={form.control}
                                  name="training_provider_url"
                                  render={({ field }) => (
                                    <FormItem className="mt-4">
                                      <FormLabel className="text-base">
                                        Web URL
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter Web URL"
                                          {...field}
                                          value={field.value ?? ''}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={form.control}
                                  name="training_provider_contact"
                                  render={({ field }) => (
                                    <FormItem className="mt-4">
                                      <FormLabel className="text-base">
                                        Contact No
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter Contact No"
                                          {...field}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={form.control}
                                  name="training_provider_blanket_purchase_order"
                                  render={({ field }) => (
                                    <FormItem className="mt-4">
                                      <FormLabel className="text-base">
                                        Blanket Purchase Order
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter Blanket Purchase Order"
                                          {...field}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={form.control}
                                  name="training_provider_estimate_length"
                                  render={({ field }) => (
                                    <FormItem className="mt-4">
                                      <FormLabel className="text-base">
                                        Estimate Length
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter Estimate Length"
                                          {...field}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormField
                                  control={form.control}
                                  name="training_provider_special_instructions"
                                  render={({ field }) => (
                                    <FormItem className="mt-4">
                                      <FormLabel className="text-base">
                                        Special Instructions
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter Special Instructions"
                                          {...field}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 p-4   border border-gray-300 rounded-md">
                        <FormLabel className="text-base">
                          Fileable Version
                        </FormLabel>
                        <FormField
                          control={form.control}
                          name="attachment"
                          render={() => (
                            <FormItem>
                              <Modal isOpen={isModalOpen} onClose={closeModal}>
                                <FormField
                                  control={form.control}
                                  name="attachment.attachment_title"
                                  render={({ field }) => (
                                    <FormItem className="mt-4">
                                      <FormLabel className="text-base">
                                        Title
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter Title"
                                          {...field}
                                        />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={form.control}
                                  name="attachment.attachment_url"
                                  render={({ field }) => (
                                    <FormItem className="mt-4">
                                      <FormLabel className="text-base">
                                        Link
                                      </FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="Enter Link"
                                          {...field}
                                        />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                                <Button
                                  className="mt-3 text-black"
                                  onClick={closeModal}
                                  disabled={
                                    !form.watch(
                                      'attachment.attachment_title'
                                    ) ||
                                    !form.watch('attachment.attachment_url')
                                  }
                                >
                                  Save
                                </Button>
                              </Modal>
                              <FormControl>
                                <div className="flex space-x-4 items-center">
                                  <div
                                    className="border border-gray-300 rounded-md  px-2 py-1 "
                                    onClick={() => {
                                      setIsModalOpen(true)
                                    }}
                                  >
                                    <i className="fa-solid fa-link cursor-pointer pr-2"></i>
                                    <FormLabel>Add Link</FormLabel>
                                  </div>
                                  <FormLabel>or</FormLabel>

                                  <FileInput
                                    key={1}
                                    register={form.register(
                                      'attachment.attachment_url'
                                    )}
                                    placeholder={'File'}
                                    reset={reset}
                                    accept={'.doc,.docs,.pdf'}
                                    getValues={form.getValues}
                                    setValue={form.setValue}
                                    onChange={fileHandler}
                                    onRemove={setOptimizeFile}
                                    required={false}
                                  >
                                    <FormLabel
                                      htmlFor="dropzone-file"
                                      className="border border-gray-300 rounded-md
                                      px-2 py-1.5 cursor-pointer"
                                    >
                                      <i className="fa-regular fa-file pr-2" />
                                      Choose File
                                    </FormLabel>
                                  </FileInput>
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="is_available_workers"
                          render={({ field }) => (
                            <FormItem className="flex  items-center gap-5 my-0">
                              <FormLabel>Make Available to workers:</FormLabel>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <i className="fa-regular fa-circle-question cursor-pointer "></i>
                                  </TooltipTrigger>
                                  <TooltipContent className="break-words max-w-xs">
                                    <p className="">
                                      Upload a blank version or include a link
                                      for workers to complete as part of their
                                      submission.
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="instructions"
                          render={({ field }) => (
                            <FormItem className="mt-4">
                              <FormControl>
                                <Input
                                  placeholder="Usage instructions"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </form>
              </Form>
            </div>
          </div>
        </ScrollArea>
      )}
    </>
  )
}

export default AddCertificateType
