import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormProvider, useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../ui/form'
import { useToast } from '../../ui/use-toast'
import { Input } from '../../ui/input'
import { Separator } from '@radix-ui/react-select'
import { Button } from '../../ui/button'
import { errorMessageHandling, isZodFieldOptional } from '../../utils/helper'
import { uploadCognitoFile1 } from '../../utils/lib/s3Service'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../ui/accordion'
import {
  EActionPageRoutes,
  IWorkerUploadCertificateRequest,
  IWorkerGetCertificatesUploads,
  IGetCertificateTypeForUser,
} from '../../../app/types'
import { FileInputWithDisplay } from '../../ui/forms/file-inputs'
import { Label } from '../../ui/label'
import {
  useGetCertificateTypeForUserQuery,
  useLazyGetWorkerCertificatesUploadsQuery,
  useUploadCertificateMutation,
} from '../../../app/services/certificates'
import { RadioGroup, RadioGroupItem } from '../../ui/radio-group'
import { CertificateHistory } from './certificate-history'
import { Badge } from '../../ui/Badge'

const currencies = [
  { label: 'USD', value: 'usd' },
  { label: 'AUD', value: 'aud' },
  { label: 'CAD', value: 'cad' },
  { label: 'MXN', value: 'mxn' },
  { label: 'GBP', value: 'gbp' },
  { label: 'EUR', value: 'eur' },
]

const UploadCertificateAction = () => {
  const { id, typeId, action } = useParams<{
    id: string
    typeId: string
    certificateId: string
    action: EActionPageRoutes
  }>()
  const [status, setStatus] = useState('')

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [optimizeFile, setOptimizeFile] = useState<File | null>(null)

  const navigator = useNavigate()
  const { toast } = useToast()

  // APi

  // To get Zod Form Schema Type
  const {
    currentData,
    //  isLoading: isLoadingCertificateType
  } = useGetCertificateTypeForUserQuery(
    {
      id: Number(typeId),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )
  const [
    trigger,
    { data: certificatesUploaded, isLoading: isLoadingUploadedCertificates },
  ] = useLazyGetWorkerCertificatesUploadsQuery()
  const [uploadCertificateMutation] = useUploadCertificateMutation()
  const certificateTypeData: IGetCertificateTypeForUser | undefined =
    useMemo(() => {
      return currentData?.response ? currentData.response : undefined
    }, [currentData?.response])

  const certificateData: IWorkerGetCertificatesUploads | undefined =
    useMemo(() => {
      if (certificatesUploaded?.response) {
        setStatus(certificatesUploaded.response.certificateDetails.status)
        return certificatesUploaded.response
      }
      return undefined
    }, [certificatesUploaded?.response])

  const UploadCertificateActionSchema = z.object({
    certificateURL: z.string().min(1, { message: 'this field is required' }),
    certificateName: z.string().min(1, { message: 'this field is required' }),
    certificateNo:
      certificateTypeData?.certificate_number_required === 'YES'
        ? z.string().min(1, { message: 'this field is required' })
        : z.string().optional(),
    issueDate: z.date({ message: 'invalid date' }),
    expiryDate:
      certificateTypeData?.expiry_date_required === 'YES'
        ? z.date({ message: 'invalid date' })
        : z.date().optional(),
    neverExpire: z.string().default('false'),
    currency: z
      .object({
        type: z.string().default('USD'),
        amount: z.coerce.number().optional(),
      })
      .optional(),
    courseProvider: z.string().optional(),
    instructorName: z.string().optional(),
    endorsement: z.string().optional(),
    notes: z.string().optional(),
  })

  const form = useForm<z.infer<typeof UploadCertificateActionSchema>>({
    resolver: zodResolver(UploadCertificateActionSchema),
  })

  useEffect(() => {
    if (certificateData) {
      setStatus(certificateData.certificateDetails.status)
      form.reset({
        certificateName: certificateData.certificateDetails.certificateName,
        certificateURL: certificateData.certificateDetails.certificateURL,
        certificateNo: certificateData.certificateDetails?.certificateNo,
        issueDate: certificateData.certificateDetails.issueDate
          ? new Date(certificateData.certificateDetails.issueDate)
          : undefined,
        expiryDate: certificateData.certificateDetails?.expiryDate
          ? new Date(certificateData.certificateDetails.expiryDate)
          : undefined,
        neverExpire: certificateData.certificateDetails.neverExpire,
        courseProvider: certificateData.certificateDetails?.courseProvider,
        instructorName: certificateData.certificateDetails?.instructor,
        endorsement: certificateData.certificateDetails?.endorsement,
        notes: certificateData.certificateDetails?.notes,
        currency: {
          type: certificateData.certificateDetails.currency?.type,
          amount: certificateData.certificateDetails.currency?.cost,
        },
      })
    }
  }, [certificateData])

  useEffect(() => {
    if (
      action === EActionPageRoutes.EDIT ||
      action === EActionPageRoutes.VIEW
    ) {
      trigger({
        id: Number(id),
        user_id: Number(loginValue?.id),
      })
    }
  }, [action, id])

  useEffect(() => {
    if (action === EActionPageRoutes.ADD) {
      setOptimizeFile(null)
      setStatus('MISSING')
      form.reset({
        certificateName: '',
        certificateURL: '',
        certificateNo: '',
        issueDate: '' as any,
        expiryDate: undefined,
        neverExpire: 'false',
        courseProvider: '',
        instructorName: '',
        endorsement: '',
        notes: '',
        currency: {
          type: 'USD',
          amount: undefined,
        },
      })
    }
  }, [action])

  async function fileHandler(originalFile: File) {
    setOptimizeFile(originalFile)
  }

  async function onSubmitAdd(
    values: z.infer<typeof UploadCertificateActionSchema>
  ) {
    setIsSubmitting(true)
    if (values.certificateURL !== '' && optimizeFile) {
      const nftSource = await uploadOnS3Handler(optimizeFile)

      if (values.certificateURL)
        values.certificateURL = nftSource ? nftSource?.file : ''
    }

    const payload: IWorkerUploadCertificateRequest = {
      certificateURL: values.certificateURL,
      certificateTypeId: Number(typeId),
      certificateName: values.certificateName,
      certificateNo: values.certificateNo,
      issueDate: values.issueDate,
      neverExpire: false,
      expiryDate: values.expiryDate,
      currency:
        values.currency?.type && values.currency?.amount
          ? {
              type: values.currency.type,
              amount: values.currency.amount,
            }
          : undefined,
      courseProvider: values.courseProvider,
      instructorName: values.instructorName,
      endorsement: values.endorsement,
      notes: values.notes,
      uploadedBy: Number(loginValue?.id),
    }

    uploadCertificateMutation(payload)
      .unwrap()
      .then(async (data) => {
        toast({
          variant: 'success',
          title: data?.response,
        })
        // Add notification to Firestore
        // await addDoc(collection(db, 'upload-certificate-notification'), {
        //   title: 'Certificate Uploaded',
        //   message: `${values.certificateName} has been uploaded successfully.`,
        //   timestamp: new Date(),
        // })

        setTimeout(() => {
          navigator('/certificates')
        }, 2000)
      })
      .catch((error) => {
        toast({
          variant: 'destructive',
          title: errorMessageHandling(error),
        })
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }

  async function uploadOnS3Handler(originalFile: any) {
    if (originalFile?.name) {
      const response = await uploadCognitoFile1(
        originalFile,
        'certificates',
        String(loginValue.id)
      )
      if (!response.success)
        return console.log('response.message', response.message)

      const nftSource = {
        file: '',
      }

      nftSource.file = response?.data as string

      return nftSource
    } else {
      return console.log('Please Select Image')
    }
  }
  return (
    <div className="card h-full w-full flex flex-col">
      <div className="relative bg-white rounded-lg text-text w-full    flex flex-col   items-center justify-between px-8 py-4 gap-4">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmitAdd)}
            className="relative w-full justify-center items-start flex flex-col gap-4 "
          >
            <div className="text-start flex items-center justify-between w-full text-xl font-medium">
              <div>
                {action === EActionPageRoutes.ADD ? 'Upload Certificate' : ''}
                {form.getValues('certificateName') && (
                  <span className=" font-semibold rounded px-1 py-1 ml-1">
                    {form.getValues('certificateName')}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                {action === EActionPageRoutes.EDIT && (
                  <Button
                    variant="outline"
                    className="bg-yellow-300 text-sm hover:bg-yellow-200 hover:opacity-100 hover:text-[#000]"
                    type="button"
                    onClick={() => {
                      navigator(`/certificates/add/${id}/${typeId}`)
                    }}
                  >
                    {!typeId ||
                    !id ||
                    isSubmitting ||
                    isLoadingUploadedCertificates ? (
                      <div className="w-full  text-center flex items-center gap-2 ">
                        <i className="fa-solid fa-circle-notch fa-spin"></i>
                        Loading...
                      </div>
                    ) : (
                      <>
                        <i className="fa-solid fa-upload pr-2"></i>
                        Upload New
                      </>
                    )}
                  </Button>
                )}
                {action === EActionPageRoutes.ADD && (
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className={`${isSubmitting ?? ' cursor-not-allowed'} text-black text-base `}
                  >
                    {!typeId ||
                    !id ||
                    isSubmitting ||
                    isLoadingUploadedCertificates ? (
                      <div className="w-full text-base text-center flex items-center gap-2">
                        <i className="fa-solid fa-circle-notch fa-spin "></i>
                        Loading...
                      </div>
                    ) : (
                      <>Save</>
                    )}
                  </Button>
                )}
              </div>
            </div>
            <Separator className=" w-full border mb-2" />
            <div className="relative w-full justify-center items-start flex flex-col md:flex-row gap-4 ">
              <div className="w-full flex flex-col">
                {!form.watch('certificateURL') ? (
                  <FileInputWithDisplay
                    key={1}
                    register={form.register('certificateURL')}
                    placeholder={'Upload Certificate'}
                    reset={form.reset}
                    accept={'.doc,.docx,.gif,.jpeg,.jpg,.pdf,.png'}
                    getValues={form.getValues}
                    setValue={form.setValue}
                    onChange={fileHandler}
                    onRemove={setOptimizeFile}
                    required={true}
                    status={status}
                    showDeleteButton={false}
                  >
                    <label htmlFor="dropzone-file" className="cursor-pointer">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6 border border-gray-300 rounded">
                        <svg
                          aria-hidden="true"
                          className="w-10 h-10 mb-3 text-blue-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M7 16a4 4 0 1 1 8 0m-4-8v12m0-12a4 4 0 0 1 8 0m-4-8a4 4 0 0 0-8 0m-4 8a4 4 0 0 0 8 0"
                          />
                        </svg>
                        <span className="text-blue-500 hover:underline">
                          Browse Computer
                        </span>
                        <p className="mt-5">
                          Accept file types: doc, docx, gif, jpeg, jpg, pdf, png
                        </p>
                      </div>
                    </label>
                  </FileInputWithDisplay>
                ) : (
                  <FileInputWithDisplay
                    key={1}
                    register={form.register('certificateURL')}
                    placeholder={'Upload Certificate'}
                    reset={form.reset}
                    accept={'.doc,.docx,.gif,.jpeg,.jpg,.pdf,.png'}
                    getValues={form.getValues}
                    setValue={form.setValue}
                    onChange={fileHandler}
                    onRemove={setOptimizeFile}
                    required={true}
                    status={status}
                    showDeleteButton={false}
                  >
                    <label htmlFor="dropzone-file" className="cursor-pointer">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6 border border-gray-300 rounded">
                        <svg
                          aria-hidden="true"
                          className="w-10 h-10 mb-3 text-blue-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M7 16a4 4 0 1 1 8 0m-4-8v12m0-12a4 4 0 0 1 8 0m-4-8a4 4 0 0 0-8 0m-4 8a4 4 0 0 0 8 0"
                          />
                        </svg>
                        <span className="text-blue-500 hover:underline">
                          Browse Computer
                        </span>
                        <p className="mt-5">
                          Accept file types: doc, docx, gif, jpeg, jpg, pdf, png
                        </p>
                      </div>
                    </label>
                  </FileInputWithDisplay>
                )}
                {(action === EActionPageRoutes.EDIT ||
                  action === EActionPageRoutes.VIEW) &&
                  certificateData?.history?.length && (
                    <Accordion
                      type="single"
                      collapsible
                      className="mt-3 border-2 rounded py-4 px-2"
                    >
                      <AccordionItem value="item-1">
                        <AccordionTrigger className="flex justify-start gap-2 font-bold  mb-3 p-0 hover:no-underline border-none">
                          HISTORY
                          <Badge className="bg-transparent text-black border-black rounded-full">
                            {certificateData?.history?.length} SUBMISSION(S)
                          </Badge>
                          {/* <span className="border rounded px-2 py-1  ">
                            
                          </span> */}
                        </AccordionTrigger>
                        <AccordionContent>
                          <CertificateHistory
                            certificateData={certificateData}
                            id={id}
                            typeId={typeId}
                          />
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}
              </div>
              <div
                className={`gap-2  p-4 rounded-2xl border-l-4  shadow-md ${status === 'APPROVED' ? 'gap-2 p-4 rounded border-l-4 border-green-600 ' : 'border-rose-400 '}`}
              >
                <Accordion type="single" collapsible className="w-max ">
                  <AccordionItem value="item-1">
                    <AccordionTrigger className="w-80 flex justify-start gap-2 font-bold mb-3 p-0 hover:no-underline capitalize">
                      Certificate Details
                      <span
                        className={`${status === 'APPROVED' ? 'text-green-600 border text-[0.7rem]  rounded-full border-green-600 px-1' : 'text-rose-400 border text-[0.7rem]  rounded-full border-rose-400 px-1'}`}
                      >
                        {status ? status?.toLowerCase() : 'Missing'}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col">
                      <div className="flex flex-col gap-2 w-full ">
                        <FormField
                          control={form.control}
                          name="certificateName"
                          render={({ field }) => (
                            <FormItem className=" flex flex-col gap-1   w-full">
                              <FormLabel>
                                Certificate Name{' '}
                                {!isZodFieldOptional(
                                  UploadCertificateActionSchema,
                                  'certificateName'
                                ) && (
                                  <sup className="text-md text-red-500">*</sup>
                                )}
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter Certificate Name"
                                  {...field}
                                  disabled={status == 'APPROVED' ? true : false}
                                />
                              </FormControl>

                              <div className="relative   ">
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="certificateNo"
                          render={({ field }) => (
                            <FormItem className=" flex flex-col gap-1 w-full">
                              <FormLabel>
                                Certificate No{' '}
                                {!isZodFieldOptional(
                                  UploadCertificateActionSchema,
                                  'certificateNo'
                                ) && (
                                  <sup className="text-md text-red-500">*</sup>
                                )}
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter Certificate No:"
                                  {...field}
                                  disabled={status == 'APPROVED' ? true : false}
                                />
                              </FormControl>

                              <div className="relative   ">
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="issueDate"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <div className="flex flex-col items-start justify-start gap-2">
                                <Label
                                  htmlFor="issueDate"
                                  className="text-right"
                                >
                                  Issue Date{' '}
                                  {!isZodFieldOptional(
                                    UploadCertificateActionSchema,
                                    'issueDate'
                                  ) && (
                                    <sup className="text-md text-red-500">
                                      *
                                    </sup>
                                  )}
                                </Label>
                                <Input
                                  title="issueDate"
                                  type="date"
                                  disabled={status == 'APPROVED' ? true : false}
                                  className="p-4 rounded-sm w-full"
                                  value={
                                    field.value instanceof Date
                                      ? field.value.toISOString().split('T')[0]
                                      : ''
                                  }
                                  onChange={(e) => {
                                    const inputDate = e.target.value

                                    // Reset expiryDate when issueDate changes
                                    form.setValue('expiryDate', undefined)

                                    // Check if the input date string is in the correct format (YYYY-MM-DD)
                                    const isValidDate =
                                      /^\d{4}-\d{2}-\d{2}$/.test(inputDate)

                                    if (isValidDate) {
                                      const date = new Date(inputDate)
                                      // Check if the Date object is valid
                                      const isRealDate = !isNaN(date.getTime())
                                      if (isRealDate) {
                                        field.onChange(date)
                                      }
                                    }
                                  }}
                                />
                                <div className="relative   ">
                                  <FormMessage />
                                </div>
                              </div>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="neverExpire"
                          render={({ field }) => (
                            <FormItem className="space-y-3 my-3">
                              <FormControl>
                                <RadioGroup
                                  onValueChange={field.onChange}
                                  value={
                                    field.value === 'true' ? 'true' : 'false'
                                  }
                                  className="flex flex-col space-y-1"
                                  disabled={status == 'APPROVED' ? true : false}
                                >
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="true" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Never Expire
                                    </FormLabel>
                                  </FormItem>
                                  <FormItem className="flex items-center space-x-3 space-y-0">
                                    <FormControl>
                                      <RadioGroupItem value="false" />
                                    </FormControl>
                                    <FormLabel className="font-normal">
                                      Select Expiry
                                    </FormLabel>
                                  </FormItem>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="expiryDate"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <div className="flex flex-col items-start justify-start gap-2">
                                <Label
                                  htmlFor="expiryDate"
                                  className="text-right"
                                >
                                  Expiry Date
                                  {!isZodFieldOptional(
                                    UploadCertificateActionSchema,
                                    'expiryDate'
                                  ) && (
                                    <sup className="text-md text-red-500">
                                      *
                                    </sup>
                                  )}
                                </Label>
                                <Input
                                  title="expiryDate"
                                  type="date"
                                  className="p-4 rounded-sm w-full"
                                  value={
                                    field.value instanceof Date
                                      ? field.value.toISOString().split('T')[0]
                                      : '' // Ensures undefined is displayed as empty
                                  }
                                  disabled={
                                    !form.getValues('issueDate') ||
                                    status == 'APPROVED'
                                      ? true
                                      : false
                                  } // Disable if issueDate is not selected
                                  min={
                                    form.getValues('issueDate') &&
                                    form
                                      .getValues('issueDate')
                                      .toISOString()
                                      .split('T')[0]
                                  }
                                  onChange={(e) => {
                                    const inputDate = e.target.value

                                    // Check if the input date string is in the correct format (YYYY-MM-DD)
                                    const isValidDate =
                                      /^\d{4}-\d{2}-\d{2}$/.test(inputDate)

                                    if (isValidDate) {
                                      const date = new Date(inputDate)
                                      // Check if the Date object is valid
                                      const isRealDate = !isNaN(date.getTime())

                                      if (isRealDate) {
                                        // Ensure the selected date is not before the issue date
                                        if (
                                          form.getValues('issueDate') &&
                                          date < form.getValues('issueDate')
                                        ) {
                                          alert(
                                            'Expiry date cannot be before the issue date.'
                                          )
                                          field.onChange(null) // Set to null if the date is before the issue date
                                        } else {
                                          field.onChange(date) // Otherwise, set the selected date
                                        }
                                      } else {
                                        field.onChange(null) // Handle invalid date as null
                                      }
                                    } else {
                                      field.onChange(null) // Handle invalid format as null
                                    }
                                  }}
                                />
                                <div className="relative">
                                  <FormMessage />
                                </div>
                              </div>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="courseProvider"
                          render={({ field }) => (
                            <FormItem className=" flex flex-col gap-1   w-full">
                              <FormLabel>Course Provider</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter courseProvider:"
                                  {...field}
                                  disabled={status == 'APPROVED' ? true : false}
                                />
                              </FormControl>

                              <div className="relative   ">
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="instructorName"
                          render={({ field }) => (
                            <FormItem className=" flex flex-col gap-1   w-full">
                              <FormLabel>Instructor/Organization</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter Instructor Name:"
                                  {...field}
                                  disabled={status == 'APPROVED' ? true : false}
                                />
                              </FormControl>

                              <div className="relative   ">
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="endorsement"
                          render={({ field }) => (
                            <FormItem className=" flex flex-col gap-1   w-full">
                              <FormLabel>Endorsement</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter Endorsement:"
                                  {...field}
                                  disabled={status == 'APPROVED' ? true : false}
                                />
                              </FormControl>

                              <div className="relative   ">
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />
                        <FormProvider {...form}>
                          <div className="flex flex-row items-center space-x-4">
                            <FormField
                              control={form.control}
                              name="currency.type"
                              render={({ field }) => (
                                <FormItem className="flex flex-col">
                                  <FormLabel>Currency</FormLabel>
                                  <FormControl>
                                    <select
                                      title="currency"
                                      onChange={(e) =>
                                        field.onChange(e.target.value)
                                      }
                                      value={field.value}
                                      className="p-2 h-10 border rounded"
                                      disabled={
                                        status == 'APPROVED' ? true : false
                                      }
                                    >
                                      <option value="" disabled>
                                        Select a currency
                                      </option>
                                      {currencies.map((currency) => (
                                        <option
                                          key={currency.value}
                                          value={currency.value}
                                        >
                                          {currency.label}
                                        </option>
                                      ))}
                                    </select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="currency.amount"
                              render={({ field }) => (
                                <FormItem className="space-y-0 w-full">
                                  <FormLabel>Amount</FormLabel>
                                  <FormControl>
                                    <Input
                                      step="any"
                                      type="number"
                                      placeholder="Enter amount"
                                      {...field}
                                      className="m-0 h-10 border rounded"
                                      disabled={
                                        status == 'APPROVED' ? true : false
                                      }
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </FormProvider>
                        <FormField
                          control={form.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem className=" flex flex-col gap-1   w-full">
                              <FormLabel>Notes</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Notes....:"
                                  {...field}
                                  disabled={status == 'APPROVED' ? true : false}
                                />
                              </FormControl>

                              <div className="relative   ">
                                <FormMessage />
                              </div>
                            </FormItem>
                          )}
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}

export default UploadCertificateAction
