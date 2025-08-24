import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import JSZip from 'jszip'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../../ui/form'
import { useToast } from '../../../ui/use-toast'
import { Input } from '../../../ui/input'
import { Separator } from '@radix-ui/react-select'
import { Textarea } from '../../../ui/textarea'
import { Button } from '../../../ui/button'
import {
  errorMessageHandling,
  getFileType,
  isValidImageType,
} from '../../../utils/helper'
import {
  uploadCognitoScromFile,
  uploadCognitoImage,
} from '../../../utils/lib/s3Service'
import {
  useCreateCourseMutation,
  useLazyFindOneCustomCourseQuery,
  useEditCustomCourseMutation,
  useDeleteCustomCourseMutation,
  // useCoursesQuery,
} from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import { RootState } from '../../../../app/store'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { EActionPageRoutes } from '../../../../app/types'
import { ImageInput, ScromFileInput } from '../../../ui/forms/file-inputs'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../../ui/alert-dialog'
import { Switch } from '../../../ui/switch'
// import { ISearchableSelectOption } from '../../../utils/searchableSelect'

const CourseActionSchema = z.object({
  title: z
    .string()
    .min(3, 'Course name must be at least 3 characters long')
    .nonempty('Course name is required'),
  // course_category: z.object({
  //   label: z.string(),
  //   ref: z.coerce.number(),
  // }),
  description: z
    .string()
    .max(1500, 'Description must contain at most 1500 character(s)'),
  scorm: z.string().nonempty('SCORM file is required'),
  thumb: z.string(),
  is_active: z.boolean().default(false),
})
const CustomCourseAction = () => {
  const location = useLocation()
  const { id } = useParams<{ id: string }>()
  const action = location.pathname.split('/')[4] as EActionPageRoutes

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [optimizeFileImage, setOptimizeImageFile] = useState<File | null>(null)
  const [optimizeFile, setOptimizeFile] = useState<File | null>(null)

  // const [categories, setCategories] = useState<ISearchableSelectOption[]>([])

  const navigator = useNavigate()

  const { toast } = useToast()

  const form = useForm<z.infer<typeof CourseActionSchema>>({
    resolver: zodResolver(CourseActionSchema),
    defaultValues: {
      title: '',
      description: '',
      is_active: true,
      // course_category: {
      //   label: '',
      //   ref: -1,
      // },
      thumb: '',
      scorm: '',
    },
  })

  // APi
  const [addCustomCourse] = useCreateCourseMutation()
  const [editCustomCourse] = useEditCustomCourseMutation()
  const [deleteCustomCourse] = useDeleteCustomCourseMutation()
  const [trigger, { data: queryData, isLoading: queryLoading }] =
    useLazyFindOneCustomCourseQuery()

  useEffect(() => {
    if (
      (action === EActionPageRoutes.EDIT ||
        action === EActionPageRoutes.VIEW) &&
      id &&
      !isNaN(Number(id))
    ) {
      trigger({
        user_id: loginValue?.id,
        course_id: Number(id),
      })
    }
  }, [id])

  useEffect(() => {
    if (!queryLoading && queryData?.response) {
      const data = queryData.response
      // const found = categories.find((_) => _.ref == data.course_category)

      form.reset({
        ...data,
        // course_category: { label: found?.label, ref: Number(found?.ref) },
      })
    }
  }, [queryData?.response])

  async function singleImageHandler(originalFile: File) {
    // const optimizedFile = await compressImage(originalFile);
    setOptimizeImageFile(originalFile)
  }
  async function fileHandler(originalFile: File) {
    setOptimizeFile(originalFile)
  }

  async function onSubmitAdd(values: z.infer<typeof CourseActionSchema>) {
    try {
      setIsSubmitting(true)
      if (values.thumb !== '' && optimizeFileImage) {
        const nftSource = await uploadOnS3Handler(optimizeFileImage)
        values.thumb = nftSource ? nftSource?.thumb : ''
      }
      if (values.scorm !== '' && optimizeFile) {
        const zip = new JSZip()
        const content = await zip.loadAsync(optimizeFile)
        const filesArray: any = []
        content.forEach((relativePath, zipEntry) => {
          console.log({ zipEntry, relativePath })
          filesArray.push({
            name: zipEntry.name,
            content: zipEntry.async('string'),
            blobContent: zipEntry.async('blob'),
          })
        })

        const unzippedFiles = await Promise.all(
          filesArray.map(async (file: any) => {
            const content = await file.content
            const blobContent = await file.blobContent

            const type = await getFileType(blobContent)

            return {
              name: file.name,
              content: content,
              type: type,
            }
          })
        )
        // check it file is scrom or not
        if (!unzippedFiles?.some((_) => _.name === 'imsmanifest.xml')) {
          return toast({
            variant: 'destructive',
            title: 'Invalid scrom file',
          })
        }

        const nftSource = await uploadOnS3Handler(optimizeFile, unzippedFiles)
        values.scorm = nftSource ? nftSource?.file : ''
      }
      console.log({ values })
      await addCustomCourse({
        ...values,
        created_by: loginValue?.id,
        // course_category: values.course_category.ref,
      })
        .unwrap()
        .then(() => {
          toast({
            variant: 'success',
            title: 'Product Uploaded Successfully',
          })
          navigator('/admin/online-training')
        })
        .catch((e) => {
          toast({
            variant: 'destructive',
            title: errorMessageHandling(e),
          })
        })
        .finally(() => {
          setIsSubmitting(false)
        })
    } catch (e: any) {
      setIsSubmitting(false)
      toast({
        variant: 'destructive',
        title: errorMessageHandling(e),
      })
    }
  }

  async function onSubmitEdit(values: z.infer<typeof CourseActionSchema>) {
    try {
      setIsSubmitting(true)

      if (values.thumb !== '' && optimizeFileImage) {
        const nftSource = await uploadOnS3Handler(optimizeFileImage)
        values.thumb = nftSource ? nftSource?.thumb : ''
      }
      if (values.scorm !== '' && optimizeFile) {
        const zip = new JSZip()
        const content = await zip.loadAsync(optimizeFile)
        const filesArray: any = []
        content.forEach((relativePath, zipEntry) => {
          console.log({ zipEntry, relativePath })
          filesArray.push({
            name: zipEntry.name,
            content: zipEntry.async('string'),
            blobContent: zipEntry.async('blob'),
          })
        })

        const unzippedFiles = await Promise.all(
          filesArray.map(async (file: any) => {
            const content = await file.content
            const blobContent = await file.blobContent

            const type = await getFileType(blobContent)

            return {
              name: file.name,
              content: content,
              type: type,
            }
          })
        )
        console.log({ unzippedFiles })
        // check it file is scrom or not
        if (!unzippedFiles?.some((_) => _.name === 'imsmanifest.xml')) {
          return toast({
            variant: 'destructive',
            title: 'Invalid scrom file',
          })
        }

        const nftSource = await uploadOnS3Handler(optimizeFile, unzippedFiles)
        console.log({ nftSource })
        values.scorm = nftSource ? nftSource?.file : ''
      }

      const updated = await editCustomCourse({
        ...values,
        id: Number(id),
        // course_category: values.course_category.ref,
      }).unwrap()

      toast({
        variant: 'success',
        title: 'Product Uploaded Successfully',
      })
      setIsSubmitting(false)

      // const found = categories.find(
      //   (_) => _.ref == updated?.response?.course_category
      // )
      form.reset({
        ...updated.response,
        // course_category: { label: found?.label, ref: Number(found?.ref) },
      })
    } catch (e: any) {
      setIsSubmitting(false)

      toast({
        variant: 'destructive',
        title: errorMessageHandling(e),
      })
    }
  }

  async function uploadOnS3Handler(originalFile: any, fileContent?: any) {
    if (originalFile?.name) {
      const isImage = isValidImageType(originalFile?.type)
      let response
      if (isImage) {
        response = await uploadCognitoImage(originalFile)
      } else {
        response = await uploadCognitoScromFile(originalFile, fileContent)
      }
      // const response = await uploadFile(optimizeFile);
      if (!response.success)
        return console.log('response.message', response.message)

      const nftSource = {
        thumb: '',
        file: '',
      }

      if (isImage) {
        nftSource.thumb = response?.data as string
      } else {
        nftSource.file = response?.data as string
      }

      return nftSource
    } else {
      return console.log('Please Select Image')
    }
  }

  const handleDelete = () => {
    setIsDeleting(true)
    deleteCustomCourse({ id: Number(id) })
      .unwrap()
      .then((_) => {
        setIsSubmitting(false)
        if (_.statusCode === 200) {
          toast({
            variant: 'success',
            title: _.response,
          })
          navigator('/admin/online-training')
        }
      })
      .catch((e) => {
        setIsDeleting(false)
        toast({
          variant: 'destructive',
          title: errorMessageHandling(e),
        })
      })
  }

  return (
    <div className="card h-full w-full flex flex-col">
      <div className="relative bg-white rounded-lg text-text w-full    flex flex-col   items-center justify-between py-4 gap-4">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(
              action === EActionPageRoutes.ADD
                ? onSubmitAdd
                : action === EActionPageRoutes.EDIT
                  ? onSubmitEdit
                  : () => {}
            )}
            className="relative w-full justify-center items-start flex flex-col gap-4 "
          >
            <div className="text-start flex items-center justify-between w-full text-xl font-medium">
              {action === EActionPageRoutes.ADD
                ? 'Create Course'
                : action === EActionPageRoutes.EDIT
                  ? 'Edit Course'
                  : 'View Course'}
              <div className="flex gap-2">
                {action === EActionPageRoutes.EDIT ? (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="text-red-500 hover:text-red-500 px-2 text-base border-none hover:bg-gray-200 "
                        disabled={isSubmitting}
                      >
                        {isDeleting ? (
                          <div className="w-full text-center flex items-center gap-2">
                            <i className="fa-solid fa-circle-notch fa-spin "></i>
                            Loading...
                          </div>
                        ) : (
                          'Delete'
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="z-[10000]">
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete your course.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete}>
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : (
                  ''
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={`${isSubmitting ?? 'cursor-not-allowed'} text-black hover:text-black px-2 text-base  bg-gray-200
                ${action !== EActionPageRoutes.ADD || (action !== EActionPageRoutes.ADD && 'hidden')}`}
                >
                  {isSubmitting ? (
                    <div className="w-full text-base text-center flex items-center gap-2">
                      <i className="fa-solid fa-circle-notch fa-spin "></i>
                      Loading...
                    </div>
                  ) : (
                    <>
                      {action === EActionPageRoutes.ADD
                        ? 'Add Course'
                        : action === EActionPageRoutes.EDIT
                          ? 'Update'
                          : 'View Course'}
                    </>
                  )}
                </Button>
              </div>
            </div>
            <Separator className=" w-full border mb-2" />

            <div className="relative w-full justify-center items-start flex  flex-col md:flex-row   gap-4 ">
              <div className="w-full flex flex-col gap-4">
                <FormField
                  control={form.control}
                  name="thumb"
                  render={({ fieldState }) => (
                    <FormItem className="flex flex-col gap-1 w-full">
                      <FormLabel>
                        Course Image{' '}
                        <sup className="text-md text-red-500">*</sup>
                      </FormLabel>
                      <ImageInput
                        register={form.register('thumb')}
                        placeholder={'Course Image'}
                        reset={form.reset}
                        getValues={form.getValues}
                        accept={'.jpeg,.jpg,.png,.svg'}
                        setValue={form.setValue}
                        onChange={singleImageHandler}
                        onRemove={setOptimizeImageFile}
                        required={true}
                      />
                      {fieldState.error && (
                        <FormMessage>{fieldState.error.message}</FormMessage>
                      )}
                    </FormItem>
                  )}
                />

                <Separator className=" w-full border " />

                {/* {( */}
                <FormField
                  control={form.control}
                  name="scorm"
                  render={({ fieldState }) => (
                    <FormItem className="flex flex-col gap-1 w-full">
                      <FormLabel>
                        SCORM File <sup className="text-md text-red-500">*</sup>
                      </FormLabel>
                      <ScromFileInput
                        key={2}
                        register={form.register('scorm')}
                        reset={form.reset}
                        getValues={form.getValues}
                        setValue={form.setValue}
                        onChange={fileHandler}
                        onRemove={setOptimizeFile}
                        required={true}
                      />

                      {fieldState.error && (
                        <FormMessage>{fieldState.error.message}</FormMessage>
                      )}
                    </FormItem>
                  )}
                />
                {/* )} */}
              </div>
              <div className=" w-full flex flex-col   gap-2">
                <div className="flex flex-col gap-2 w-full ">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className=" flex flex-col gap-1   w-full">
                        <FormLabel>
                          Name <sup className="text-md text-red-500">*</sup>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter Course Name" {...field} />
                        </FormControl>

                        <div className="relative   ">
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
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
                  {/* <FormProvider {...form}>
                    <form>
                      <SearchableSelect
                        name="course_category"
                        defaultValue={form.getValues('course_category')}
                        options={categories}
                        label="Select a category for this course"
                      />
                    </form>
                  </FormProvider> */}

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter Description..."
                            {...field}
                          />
                        </FormControl>

                        <div className="relative pb-4">
                          <FormMessage />
                        </div>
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
  )
}

export default CustomCourseAction
