import { z } from 'zod'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../ui/tabs'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../../../ui/form'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../../ui/tooltip'
import { Switch } from '../../../../ui/switch'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '../../../../ui/input'
// import Modal from '../../../../common/modals/modal'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../../../ui/button'
import {
  FileInputWithDisplay,
  ImageInput,
} from '../../../../ui/forms/file-inputs'
import { Separator } from '../../../../ui/separator'
import SearchableSelect from '../../../../utils/searchableSelect'
import languages from 'iso-language-codes'
import { RadioGroup, RadioGroupItem } from '../../../../ui/radio-group'
// import { Label } from '../../../../ui/label'
import {
  // displayDateString,
  // divisions,
  errorMessageHandling,
  isValidImageType,
  timeZoneOptions,
} from '../../../../utils/helper'
// import { PhoneInput } from 'react-international-phone'
import { Checkbox } from '../../../../ui/checkbox'
import {
  EWorkType,
  ICreateWorkerRequest,
  EWorkerPasswordType,
  IEmergencyRoles,
  EActionPageRoutes,
  IUpdateWorkerRequest,
  YesNoEnum,
  IFetchError,
  IErrorResponse,
  CsvWorker,
} from '../../../../../app/types'
import {
  useCreateWorkerMutation,
  useUpdateWorkerMutation,
  useGetEmergencyRolesQuery,
  useLazyFindWorkerQuery,
  useDeleteWorkerMutation,
  useFindAllWorkersQuery,
  useCreateBulkWorkersMutation,
  useCreateUniqueUserNameQuery,
  useSendWelcomeEmailMutation,
  // useUserLoginActivityQuery,
} from '../../../../../app/services/api'
import { toast } from '../../../../ui/use-toast'
import {
  deleteFile,
  uploadCognitoFile1,
  uploadCognitoImage,
} from '../../../../utils/lib/s3Service'
import { useNavigate, useParams } from 'react-router-dom'
import { Country, State } from 'country-state-city'
import { useAppSelector } from '../../../../../app/hooks'
import { RootState } from '../../../../../app/store'
// const { VITE_CLOUD_FRONT_URL } = import.meta.env
// import AddressForm from './../form/address-form'
import moment from 'moment-timezone'
import 'react-international-phone/style.css'
import { useGetAllLocationsQuery } from '../../../../../app/services/location-and-division'
import { useGetAllPositionsQuery } from '../../../../../app/services/position-and-role'
import { useWorkerStateContext } from '../state-management/worker-state-context'
// import Loader from '../../../../Loader/Loader'
// Add these imports at the top
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../../ui/dialog'
import AssignedUsers from '../../../users/components/assigned-users'
import WorkerImportModal from './components/WorkerImportModal'
import CsvWorkerImport from './components/CsvWorkerImport'
import { Mail, Upload } from 'lucide-react'
import InputField from './../../../../ui/forms/inputField'

import DeleteButton, {
  DeleteButtonWithCourse,
} from './../../../../ui/button/delete-button'

import PhoneInputField from '../../../../ui/forms/phone-input/phone-input'
import { LoadingButton } from '../../../../ui/button/loading-button'

// EHS Positions
export const positions = [
  { label: 'EHS Assistance Manager', ref: '1' },
  { label: 'EHS Manager', ref: '2' },
  { label: 'EHS Supervisor', ref: '3' },
  { label: 'EHS Student', ref: '4' },
]

// Col-1 Schemas
const selectionSchema = z.object({
  label: z.string(),
  ref: z.string(),
})

const emergencyContactsSchema = z.object({
  name: z
    .string()
    .min(1, { message: 'This field is required' })
    .regex(/^[a-zA-Z0-9\s]+$/, {
      message: 'Only letters, numbers, and spaces are allowed',
    }),
  phone: z
    .string()
    .min(1, { message: 'This field is required' })
    .regex(/^\d+$/, { message: 'Only numbers are allowed' }),
  relationship: z.string().optional(),
})

const emergencyRolesSchema = z.object({
  id: z.number(),
  role: z.string(),
  icon: z.string(),
  selected: z.boolean(),
})

const temporaryPasswordRequiredSchema = z.object({
  newPassword: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters long' })
    .refine((value) => /[!@#$%^&*(),.?":{}|<>]/g.test(value), {
      message: 'Password must contain at least one special character',
    }),
  confirmPassword: z.string().min(1, { message: 'invalid password' }),
  sendEmail: z.boolean().default(false),
})

const temporaryPasswordOptionalSchema = z.object({
  newPassword: z.string().default(''),
  confirmPassword: z.string().default(''),
  sendEmail: z.boolean().default(false),
})

const E_YES_NO = z.enum(['YES', 'NO'])

type workerDataTableType = {
  pageName: string
  disable?: boolean
}
const { VITE_CLOUD_FRONT_URL } = import.meta.env
const WorkerAction = (props: workerDataTableType) => {
  const { id: workerId, action } = useParams<{
    id: string
    action: EActionPageRoutes
  }>()

  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [uniqueUserNameData, setUniqueUserNameData] = useState({
    first_name: '',
    last_name: '',
  })
  // Add these state variables
  // const [isUsernameManuallyEdited, setIsUsernameManuallyEdited] =
  //   useState(false)
  // const [usernameSuggestions, setUsernameSuggestions] = useState<string>()

  // const downloadQRCodeRef = useRef<any>()
  const documentButtonRef = useRef<any>()
  // const [filters, setFilters] = useState(initialFilters)
  const [temporaryPasswordIsSelected, setTemporaryPasswordIsSelected] =
    useState(false)
  const navigator = useNavigate()
  const { setWorkerProviderState } = useWorkerStateContext()

  // APi
  const { currentData: uniqueUserNameDataResponse } =
    useCreateUniqueUserNameQuery(
      {
        ...uniqueUserNameData,
      },
      {
        refetchOnMountOrArgChange: true,
        skip: !uniqueUserNameData.first_name || !uniqueUserNameData.last_name,
      }
    )

  // Tabs
  const [scrollValue, setScrollValue] = useState<any>(0)
  const rowContainer = useRef<any>()

  const WorkerActionSchema = z.object({
    created_by: z.number().optional(),
    workerImage: z.string().optional(),
    language: selectionSchema.optional(),
    timeZone: selectionSchema.optional(),
    // .refine(
    //   (data) => {
    //     if (!data?.ref?.length) return false
    //     return true
    //   },
    //   {
    //     message: 'This Field Is Required',
    //     path: ['timeZone'],
    //   }
    // ),
    password: z.enum([
      'SEND_LOGIN_EMAIL',
      'CREATE_TEMPORARY_PASSWORD',
      `DONT_CREATE_PASSWORD_YET`,
    ]),
    temporaryPassword: (temporaryPasswordIsSelected
      ? temporaryPasswordRequiredSchema
      : temporaryPasswordOptionalSchema
    )
      .optional()
      .refine(
        (_) => {
          if (_?.newPassword !== _?.confirmPassword) {
            return false
          }
          return true
        },
        {
          message: 'password do not match',
          path: ['confirmPassword'],
        }
      ),
    userStatus: z.boolean(),
    userMakeAdminStatus: z.boolean(),
    greenHand: z
      .object({
        greenHandIsActive: z.boolean(),
        greenHandDate: z.date({ message: 'invalid date' }).optional(),
      })
      .refine(
        (_) => {
          if (_.greenHandIsActive && !_.greenHandDate) return false
          return true
        },
        {
          message: 'Valid date is required when green hand is active',
          path: ['greenHandDate'],
        }
      ),
    userDetails_supervisor: selectionSchema.optional(),
    userDetails_firstName: z
      .string()
      .min(2, 'First name must be at least 2 characters')
      .max(30, 'First name must be at most 30 characters')
      .regex(/^(?!.* {2,})[a-zA-Z0-9áéíóúüñÁÉÍÓÚÜÑ ]+$/, {
        message:
          'Only letters (including Spanish), numbers, and single spaces are allowed (no double spaces)',
      })
      .transform((val) => val.trim()),

    userDetails_lastName: z
      .string()
      .min(2, 'Last name must be at least 2 characters')
      .max(30, 'Last name must be at most 30 characters')
      .regex(/^(?!.* {2,})[a-zA-Z0-9áéíóúüñÁÉÍÓÚÜÑ ]+$/, {
        message:
          'Only letters (including Spanish), numbers, and single spaces are allowed (no double spaces)',
      })
      .transform((val) => val.trim()),
    userDetails_userName: z
      .string()
      .min(1, { message: 'This field is required' })
      .regex(/^[^\s]+$/, {
        message: 'Spaces are not allowed',
      })
      .transform((val) => val.trim().toLowerCase()),
    userDetails_positions: selectionSchema.optional(),
    userDetails_location: selectionSchema
      // .refine(
      //   (data) => {
      //     if (!data?.ref?.length) return false
      //     return true
      //   },
      //   {
      //     message: 'This field is required',
      //     path: ['userDetails_location'],
      //   }
      // )
      .optional(),
    userDetails_hireDate: z.date({ message: 'invalid date' }).optional(),
    userDetails_workType: z.enum(['EMPLOYEE', 'CONTRACTOR']),
    contractor_company: z.string(),
    contractor_province: z.string(),
    contractor_city: z.string(),
    contractor_address: z.string(),
    contractor_zip: z.string(),
    contactInfo_email: z
      .string()
      .min(1, { message: 'Email is required' })
      .email({ message: 'Email format is not correct' })
      .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, {
        message: 'Email contains invalid characters',
      }),

    contactInfo_ext: z.string().optional(),
    contactInfo_officePhone: z.string().optional(),
    contactInfo_cellPhone: z.string().optional(),
    contactInfo_homePhone: z.string().optional(),
    emergencyContacts: z.array(emergencyContactsSchema).optional(),
    emergencyRoles: z.array(emergencyRolesSchema).optional(),
    sharedNotes: z.string().max(1000).optional(),
    //
    hr_notes_address: z.string().optional(),
    hr_notes_country: selectionSchema.optional(),
    hr_notes_province: selectionSchema.optional(),
    hr_notes_suite: z.string().optional(),
    hr_notes_city: z.string().optional(),
    hr_notes_zip_code: z.string().optional(),
    hr_status_release_date: z.date({ message: 'invalid date' }).optional(),
    hr_status_eligible_for_hire: E_YES_NO.default('NO'),
    hr_status_eligible_for_hire_date: z
      .date({ message: 'invalid date' })
      .optional(),
    hr_status_release_reason: z.string().max(500).optional(),
    personal_detail_dob: z.date({ message: 'invalid date' }).optional(),
    personal_detail_social: z.string().optional(),
    personal_detail_health: z.string().optional(),
    personal_detail_allergies: z.string().optional(),
    personal_detail_minority: E_YES_NO.default('NO'),
    personal_detail_Indigenous: E_YES_NO.default('NO'),
    notes: z.string().max(1350).optional(),
    documents: z.string().optional(),
  })

  // Form Default Values
  // const states = selectedCountry ? State.getStatesOfCountry(selectedCountry) : [];

  const initialFormValues: z.infer<typeof WorkerActionSchema> = {
    created_by: loginValue.id,
    userStatus: true,
    userMakeAdminStatus: false,
    workerImage: '',
    password: 'SEND_LOGIN_EMAIL',
    temporaryPassword: {
      newPassword: '',
      confirmPassword: '',
      sendEmail: false,
    },
    userDetails_workType: 'EMPLOYEE',
    emergencyContacts: undefined,
    emergencyRoles: [],
    timeZone: {
      ref: moment.tz.guess(),
      label: `UTC${moment.tz(moment.tz.guess()).format('Z')} ${moment.tz.guess()} (${moment.tz(moment.tz.guess()).zoneAbbr()})`,
    },
    greenHand: {
      greenHandIsActive: false,
      greenHandDate: undefined as any,
    },
    userDetails_firstName: '',
    userDetails_lastName: '',
    userDetails_userName: '',
    userDetails_positions: {
      label: '',
      ref: '',
    },
    userDetails_location: {
      label: '',
      ref: '',
    },
    contractor_company: '',
    contractor_province: '',
    contractor_city: '',
    contractor_address: '',
    contractor_zip: '',
    contactInfo_email: '',
    //
    hr_notes_address: '',
    hr_notes_suite: '',
    hr_notes_city: '',
    hr_notes_zip_code: '',
    hr_status_eligible_for_hire: 'NO',
    personal_detail_minority: 'NO',
    personal_detail_Indigenous: 'NO',
    hr_status_release_reason: '',
    personal_detail_social: '',
    personal_detail_health: '',
    personal_detail_allergies: '',
    notes: '',
    documents: '',
    hr_notes_province: {
      ref: '',
      label: '',
    },
    hr_notes_country: {
      ref: '',
      label: '',
    },
  }

  const [userCourseData, setUserCourseData] = useState<number | undefined>()
  const [optimizeFileImage, setOptimizeImageFile] = useState<File | null>(null)

  const [optimizeDocumentFile, setOptimizeDocumentFile] = useState<File | null>(
    null
  )

  console.log({ userCourseData })

  const [sendWelcomeEmailMutation, { isLoading: sendEmailIsLoading }] =
    useSendWelcomeEmailMutation()
  const [isLoading, setIsLoading] = useState(false)
  const [modalProps, setModalProps] = useState({
    user_id: -1,
    user_name: '',
    user_email: '',
  })

  const [open, setOpen] = useState(false)
  const [showMore, setShowMore] = useState(false)
  const form = useForm<z.infer<typeof WorkerActionSchema>>({
    resolver: zodResolver(WorkerActionSchema),
    defaultValues: initialFormValues,
  })

  // Update this useEffect to handle username suggestions
  useEffect(() => {
    if (
      uniqueUserNameDataResponse?.response &&
      form.getValues('userDetails_userName') === ''
    ) {
      const baseUsername = uniqueUserNameDataResponse.response
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '')
      // Generate multiple suggestions (you can modify this logic)
      // const suggestions = [
      //   baseUsername,
      //   `${baseUsername}${Math.floor(Math.random() * 100)}`,
      //   `${baseUsername.replace(/\s+/g, '')}${Math.floor(Math.random() * 100)}`,
      // ]
      // setUsernameSuggestions(baseUsername)
      form.setValue('userDetails_userName', baseUsername)
    }
  }, [uniqueUserNameDataResponse])

  // Add debouncing for name inputs
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setUniqueUserNameData({
        first_name: form.watch('userDetails_firstName').trim(),
        last_name: form.watch('userDetails_lastName').trim(),
      })
    }, 500) // 500ms debounce

    return () => clearTimeout(timeoutId)
  }, [form.watch('userDetails_firstName'), form.watch('userDetails_lastName')])
  // const isGreenHandActivated = form.watch('greenHand.greenHandIsActive')

  const uploadOnS3Handler = async (originalFile: any) => {
    if (originalFile?.name) {
      const isImage = isValidImageType(originalFile?.type)

      let response
      if (isImage) response = await uploadCognitoImage(originalFile)
      else
        response = await uploadCognitoFile1(
          originalFile,
          'document',
          String(workerId)
        )

      // const response = await uploadFile(optimizeFile);
      if (!response?.success)
        return console.log('response.message', response?.message)

      const nftSource = {
        file: '',
      }

      nftSource.file = `${VITE_CLOUD_FRONT_URL}/${response?.data as string}`

      return nftSource
    } else {
      return console.log('Please Select file')
    }
  }

  // APi
  const { currentData: workerListingData, isFetching: isWorkerFetching } =
    useFindAllWorkersQuery(
      {
        page: 0,
        start: 0,
        rows: 1000,
        createdBy: loginValue?.id,
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )
  const [createWorkerMutation, { isLoading: isLoadingCreating }] =
    useCreateWorkerMutation()
  const [createBulkWorkersMutation] = useCreateBulkWorkersMutation()
  const [deleteWorkerMutation, { isLoading: isLoadingDelete }] =
    useDeleteWorkerMutation()
  const [updateWorkerMutation, { isLoading: isLoadingUpdating }] =
    useUpdateWorkerMutation()

  const {
    currentData: emergencyRolesData,
    isLoading: isLoadingEmergencyRolesData,
  } = useGetEmergencyRolesQuery({}, { refetchOnMountOrArgChange: true })
  const [trigger, { data: findWorkerData, isLoading: isLoadingFindWorker }] =
    useLazyFindWorkerQuery()

  // const { currentData: userLoginActivity } = useUserLoginActivityQuery(
  //   workerId,
  //   {
  //     refetchOnMountOrArgChange: true,
  //   }
  // )
  const { currentData: locations } = useGetAllLocationsQuery(
    { created_by: loginValue?.id?.toString() },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  useEffect(() => {
    if (props.pageName) {
      setWorkerProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName])

  const locationOptions = useMemo(() => {
    return (
      locations?.response?.data?.map((location: any) => ({
        label: location.name,
        ref: String(location.id),
      })) || [{ label: '', ref: '' }]
    )
  }, [locations])
  // const { currentData: locations } = useGetAllLocationsQuery()

  // const locationOptions = locations?.response?.data?.map((location: any) => ({
  //   label: location.name,
  //   ref: String(location.id),
  // }))
  const { currentData: allPositions, refetch: positionRefetch } =
    useGetAllPositionsQuery(
      {
        created_by: loginValue?.id,
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )
  const positionOptions: Array<z.infer<typeof selectionSchema>> | undefined =
    allPositions?.response?.map((position: any) => ({
      label: position.name,
      ref: String(position.id),
    }))
  console.log({ positionOptions })
  const workerList = useMemo(() => {
    if (workerListingData?.response?.result.length) {
      return workerListingData.response?.result.map((_) => ({
        ref: String(_.user_id),
        label: _.name,
      }))
    } else return []
  }, [workerListingData?.response])

  useEffect(() => {
    if (emergencyRolesData?.response.length) {
      form.setValue('emergencyRoles', emergencyRolesData.response)
    }
  }, [emergencyRolesData?.response])

  useEffect(() => {
    if (findWorkerData?.response) {
      let supervisor: undefined | z.infer<typeof selectionSchema> = undefined
      workerList.forEach((_) => {
        if (Number(_.ref) === Number(findWorkerData.response.supervisor_id))
          supervisor = { ref: String(_.ref), label: _.label }
      })
      let position: undefined | z.infer<typeof selectionSchema> = undefined
      positionOptions?.forEach((_) => {
        if (_.ref === findWorkerData.response.user_details_positions)
          position = _
      })
      let division: undefined | z.infer<typeof selectionSchema> = undefined
      locationOptions?.forEach((_: any) => {
        if (_.ref === findWorkerData.response.user_details_location)
          division = _
      })
      let language: undefined | z.infer<typeof selectionSchema> = undefined
      languages.forEach((_) => {
        if (_.iso639_1 === findWorkerData.response.language)
          language = { ref: _.iso639_1, label: _.name }
      })
      let timeZone: undefined | z.infer<typeof selectionSchema> = undefined
      timeZoneOptions.forEach((_) => {
        if (_.ref === findWorkerData.response.time_zone)
          timeZone = { ref: _.ref, label: _.label }
      })
      let country: undefined | z.infer<typeof selectionSchema> = undefined
      Country.getAllCountries().forEach((_) => {
        if (_.isoCode === findWorkerData.response.hr_notes_country)
          country = { ref: _.isoCode, label: _.name }
      })
      let province: undefined | z.infer<typeof selectionSchema> = undefined
      State.getStatesOfCountry(
        findWorkerData.response.hr_notes_country
      ).forEach((_) => {
        if (_.isoCode === findWorkerData.response.hr_notes_province)
          province = { ref: _.isoCode, label: _.name }
      })

      const emergencyRoles = form.getValues('emergencyRoles')?.map((_) => {
        if (findWorkerData.response.emergencyRoles?.some((r) => r?.id === _.id))
          return {
            id: _.id,
            role: _.role,
            icon: _.icon,
            selected: true,
          }
        else
          return {
            id: _.id,
            role: _.role,
            icon: _.icon,
            selected: false,
          }
      })

      form.reset({
        language: language ?? { label: 'English', ref: 'en' },
        timeZone: timeZone,
        userStatus: findWorkerData.response.status,
        userMakeAdminStatus:
          findWorkerData.response.user_role_id === 2 ||
          findWorkerData.response.user_role_id === 1 ||
          findWorkerData.response.user_role_id === 42
            ? true
            : false,
        workerImage: findWorkerData.response?.picture || '',
        password: findWorkerData.response.password_type,
        userDetails_workType: findWorkerData.response.worker_type,
        emergencyContacts: findWorkerData.response.emergencyContact,
        emergencyRoles: emergencyRoles,
        greenHand: {
          greenHandIsActive: findWorkerData.response.green_hand_is_active,
          greenHandDate: findWorkerData.response?.green_hand_date
            ? new Date(findWorkerData.response.green_hand_date)
            : undefined,
        },
        userDetails_hireDate: findWorkerData.response?.user_details_hire_date
          ? new Date(findWorkerData.response.user_details_hire_date)
          : undefined,
        userDetails_firstName: findWorkerData.response.first_name,
        userDetails_lastName: findWorkerData.response.last_name,
        userDetails_supervisor: supervisor,
        userDetails_userName: findWorkerData.response.user_name,
        userDetails_positions: position,
        userDetails_location: division,
        contractor_company: findWorkerData.response.contractor_company,
        contractor_province: findWorkerData.response.contractor_province,
        contractor_city: findWorkerData.response.contractor_city,
        contractor_address: findWorkerData.response.contractor_address,
        contractor_zip: findWorkerData.response.contractor_zip,
        contactInfo_email: findWorkerData.response.email,
        contactInfo_ext: findWorkerData.response.contact_info_ext || '',
        contactInfo_officePhone:
          findWorkerData.response.contact_info_office_phone || '',
        contactInfo_homePhone:
          findWorkerData.response.contact_info_home_phone || '',
        contactInfo_cellPhone:
          findWorkerData.response.contact_info_cell_phone || '',
        sharedNotes: findWorkerData.response.shared_notes || '',
        //
        hr_notes_address: findWorkerData.response?.hr_notes_address || '',
        hr_notes_suite: findWorkerData.response?.hr_notes_suite || '',
        hr_notes_country: country || { ref: '', label: '' },
        hr_notes_province: province || { ref: '', label: '' },
        hr_notes_city: findWorkerData.response?.hr_notes_city || '',
        hr_notes_zip_code: findWorkerData.response?.hr_notes_zip_code || '',
        hr_status_release_date: findWorkerData.response?.hr_status_release_date
          ? new Date(findWorkerData.response.hr_status_release_date)
          : undefined,
        hr_status_eligible_for_hire: findWorkerData.response
          ?.hr_status_eligible_for_hire as YesNoEnum,
        hr_status_eligible_for_hire_date: findWorkerData.response
          ?.hr_status_eligible_for_hire_date
          ? new Date(findWorkerData.response.hr_status_eligible_for_hire_date)
          : undefined,
        hr_status_release_reason:
          findWorkerData.response?.hr_status_release_reason || '',
        personal_detail_dob: findWorkerData.response?.personal_detail_dob
          ? new Date(findWorkerData.response.personal_detail_dob)
          : undefined,
        personal_detail_social:
          findWorkerData.response?.personal_detail_social || '',
        personal_detail_health:
          findWorkerData.response?.personal_detail_health || '',
        personal_detail_allergies:
          findWorkerData.response?.personal_detail_allergies || '',
        personal_detail_minority: findWorkerData.response
          ?.personal_detail_minority as YesNoEnum,
        personal_detail_Indigenous: findWorkerData.response
          ?.personal_detail_Indigenous as YesNoEnum,
        notes: findWorkerData.response?.notes || '',
        documents: findWorkerData.response?.documents || '',
      })
      if (workerId) {
        setModalProps({
          user_id: Number(workerId),
          user_name: findWorkerData.response.user_name,
          user_email: findWorkerData.response.email,
        })
      }
    }
  }, [findWorkerData?.response])

  useEffect(() => {
    if (
      (action === EActionPageRoutes.EDIT ||
        action === EActionPageRoutes.VIEW) &&
      workerId &&
      !isNaN(Number(workerId))
    ) {
      trigger({
        user_id: Number(workerId),
      })
    }
  }, [workerId])

  useEffect(() => {
    if (
      isLoadingFindWorker ||
      isLoadingEmergencyRolesData ||
      isLoadingCreating ||
      isLoadingUpdating ||
      isLoadingDelete ||
      isWorkerFetching
    ) {
      setIsLoading(true)
    } else setIsLoading(false)
  }, [
    isLoadingFindWorker,
    isLoadingEmergencyRolesData,
    isLoadingCreating,
    isLoadingUpdating,
    isLoadingDelete,
    isWorkerFetching,
  ])

  useEffect(() => {
    rowContainer.current.scrollLeft += scrollValue ?? 0
  }, [scrollValue])

  useEffect(() => {
    if (form.watch('password') === 'CREATE_TEMPORARY_PASSWORD')
      setTemporaryPasswordIsSelected(true)
    else setTemporaryPasswordIsSelected(false)
  }, [form.watch('password')])

  const onSubmitAdd = async (values: z.infer<typeof WorkerActionSchema>) => {
    setIsLoading(true)
    if (values.workerImage !== '' && optimizeFileImage) {
      const nftSource = await uploadOnS3Handler(optimizeFileImage)
      values.workerImage = nftSource ? nftSource?.file : ''
    }

    const selectEmergencyRoles: IEmergencyRoles[] | undefined = []
    values.emergencyRoles?.forEach((_) => {
      if (_.selected) {
        selectEmergencyRoles.push({
          id: _.id,
          role: _.role,
          icon: _.icon,
          selected: _.selected,
        })
      }
    })

    const data: ICreateWorkerRequest = {
      created_by: loginValue.id,
      timeZone: values?.timeZone?.ref || '',
      language: values.language?.ref,
      password: values.password as EWorkerPasswordType,
      temporaryPassword: values.temporaryPassword,
      userStatus: values.userStatus,
      userMakeAdminStatus: values.userMakeAdminStatus,
      greenHand: values.greenHand,
      workerImage: values.workerImage,
      userDetails_hireDate: values?.userDetails_hireDate,
      userDetails_firstName: values.userDetails_firstName,
      userDetails_supervisor: Number(values.userDetails_supervisor?.ref),
      userDetails_lastName: values.userDetails_lastName,
      userDetails_userName: values.userDetails_userName,
      userDetails_positions: values?.userDetails_positions?.ref || '',
      userDetails_location: values?.userDetails_location?.ref || '',
      userDetails_workType: values.userDetails_workType as EWorkType,
      contractor_company: values.contractor_company,
      contractor_province: values.contractor_province,
      contractor_city: values.contractor_city,
      contractor_address: values.contractor_address,
      contractor_zip: values.contractor_zip,
      contactInfo_email: values.contactInfo_email,
      contactInfo_officePhone: values.contactInfo_officePhone,
      contactInfo_ext: values.contactInfo_ext,
      contactInfo_homePhone: values.contactInfo_homePhone,
      contactInfo_cellPhone: values.contactInfo_cellPhone,
      emergencyContacts: values?.emergencyContacts,
      emergencyRoles: selectEmergencyRoles,
      sharedNotes: values.sharedNotes,
      hr_notes_address: values.hr_notes_address,
      hr_notes_city: values.hr_notes_city,
      hr_notes_country: values.hr_notes_country?.ref,
      hr_notes_province: values.hr_notes_province?.ref,
      hr_notes_zip_code: values.hr_notes_zip_code,
    }

    await createWorkerMutation(data)
      .unwrap()
      .then(() => {
        toast({
          variant: 'success',
          title: 'Employee Added Successfully',
        })
        setTimeout(() => {
          navigator('/admin/employees')
        }, 1000)
      })
      .catch((e) => {
        if (values.workerImage !== '' && optimizeFileImage)
          deleteFile(String(values.workerImage))
        toast({
          variant: 'destructive',
          title: errorMessageHandling(e),
        })
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  const onSubmitEdit = async (values: z.infer<typeof WorkerActionSchema>) => {
    console.log('edit called')
    setIsLoading(true)
    if (values.workerImage !== '' && optimizeFileImage) {
      const nftSource = await uploadOnS3Handler(optimizeFileImage)
      values.workerImage = nftSource ? nftSource?.file : ''
    }
    if (values.documents !== '' && optimizeDocumentFile) {
      const nftSource = await uploadOnS3Handler(optimizeDocumentFile)
      values.documents = nftSource ? nftSource?.file : ''
    }

    const selectEmergencyRoles: IEmergencyRoles[] | undefined = []
    values.emergencyRoles?.forEach((_) => {
      if (_.selected) {
        selectEmergencyRoles.push({
          id: _.id,
          role: _.role,
          icon: _.icon,
          selected: _.selected,
        })
      }
    })
    const defaultUserMakeAdminStatus =
      findWorkerData?.response?.user_role_id === 2 ||
      findWorkerData?.response?.user_role_id === 1 ||
      findWorkerData?.response?.user_role_id === 42
        ? true
        : false

    const userMakeAdminStatusChanged =
      defaultUserMakeAdminStatus !== values.userMakeAdminStatus
    const data: IUpdateWorkerRequest = {
      user_id: Number(workerId),
      created_by: loginValue.id,
      timeZone: values?.timeZone?.ref || '',
      language: values.language?.ref,
      userStatus: values.userStatus,
      greenHand: values.greenHand,
      workerImage: values.workerImage,
      userDetails_firstName: values.userDetails_firstName?.trim() || '',
      userDetails_hireDate: values.userDetails_hireDate,
      userDetails_lastName: values.userDetails_lastName?.trim() || '',
      userDetails_supervisor: Number(values.userDetails_supervisor?.ref),
      userDetails_userName: values.userDetails_userName?.trim() || '',
      userDetails_positions: values?.userDetails_positions?.ref || '',
      userDetails_location: values?.userDetails_location?.ref || '',
      userDetails_workType: values.userDetails_workType as EWorkType,
      contractor_company: values.contractor_company,
      contractor_province: values.contractor_province,
      contractor_city: values.contractor_city,
      contractor_address: values.contractor_address,
      contractor_zip: values.contractor_zip,
      contactInfo_email: values.contactInfo_email,
      contactInfo_ext: values.contactInfo_ext,
      contactInfo_officePhone: values.contactInfo_officePhone,
      contactInfo_homePhone: values.contactInfo_homePhone,
      contactInfo_cellPhone: values.contactInfo_cellPhone,
      emergencyContacts: values?.emergencyContacts,
      emergencyRoles: selectEmergencyRoles,
      sharedNotes: values.sharedNotes,
      //
      hr_notes_address: values.hr_notes_address,
      hr_notes_suite: values.hr_notes_suite,
      hr_notes_country: values.hr_notes_country?.ref,
      hr_notes_province: values.hr_notes_province?.ref,
      hr_notes_city: values.hr_notes_city,
      hr_notes_zip_code: values.hr_notes_zip_code,
      hr_status_release_date: values.hr_status_release_date,
      hr_status_eligible_for_hire:
        values?.hr_status_eligible_for_hire as YesNoEnum,
      hr_status_eligible_for_hire_date: values.hr_status_eligible_for_hire_date,
      hr_status_release_reason: values.hr_status_release_reason,
      personal_detail_dob: values.personal_detail_dob,
      personal_detail_social: values.personal_detail_social,
      personal_detail_health: values.personal_detail_health,
      personal_detail_allergies: values.personal_detail_allergies,
      personal_detail_minority: values.personal_detail_minority as YesNoEnum,
      personal_detail_Indigenous:
        values.personal_detail_Indigenous as YesNoEnum,
      notes: values.notes,
      documents: values.documents,
      ...(userMakeAdminStatusChanged && {
        userMakeAdminStatus:
          findWorkerData?.response?.user_role_id === 2 ||
          findWorkerData?.response?.user_role_id === 3
            ? values.userMakeAdminStatus
            : undefined,
      }),
    }
    console.log('update -->', data)
    await updateWorkerMutation(data)
      .unwrap()
      .then(() => {
        toast({
          variant: 'success',
          title: 'Employee Updated Successfully',
        })
      })
      .catch((e) => {
        toast({
          variant: 'destructive',
          title: errorMessageHandling(e),
        })
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  async function singleImageHandler(originalFile: File) {
    setOptimizeImageFile(originalFile)
  }

  const documentHandler = async (originalFile: File) => {
    setOptimizeDocumentFile(originalFile)
  }

  const handleDeleteWorker = async () => {
    if (workerId && isNaN(Number(workerId)))
      return toast({
        variant: 'destructive',
        title: 'Invalid worker Id',
      })

    deleteWorkerMutation({ worker_id: Number(workerId) })
      .unwrap()
      .then((_) => {
        toast({
          variant: 'success',
          title: _.response,
        })
        navigator('/admin/employees')
      })
      .catch((e) => {
        toast({
          variant: 'destructive',
          title: errorMessageHandling(e),
        })
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  // Add these state variables in the WorkerAction component
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [bulkWorkers, setBulkWorkers] = useState<CsvWorker[]>([])
  const handleBulkSubmit = async (workers: CsvWorker[]) => {
    try {
      const payload: ICreateWorkerRequest[] = workers.map((worker) => ({
        created_by: loginValue.id,
        userDetails_firstName: worker.firstName,
        userDetails_lastName: worker.lastName,
        userDetails_userName: worker.userName,
        contactInfo_email: worker.email,
        userDetails_positions:
          positionOptions?.find((p) => p.label === worker.position)?.ref || '',
        contactInfo_cellPhone: worker.phone || '',
        password: EWorkerPasswordType.SEND_LOGIN_EMAIL, // Use enum value instead of string literal
        userStatus: true,
        userMakeAdminStatus: false,
        timeZone: initialFormValues.timeZone?.ref || '',
        language: initialFormValues.language?.ref || 'en',
        userDetails_workType: EWorkType.EMPLOYEE, // Also fix workType if needed
        greenHand: { greenHandIsActive: false },
        temporaryPassword: undefined,
        workerImage: '',
        userDetails_location: '',
        contractor_company: '',
        contractor_province: '',
        contractor_city: '',
        contractor_address: '',
        contractor_zip: '',
      }))
      await createBulkWorkersMutation(payload).unwrap()
      toast({ variant: 'success', title: 'Successfully created workers' })
      navigator('/admin/employees')
    } catch (error) {
      const err = error as IFetchError | IErrorResponse
      toast({
        variant: 'destructive',
        title: errorMessageHandling(err),
      })
    }
  }

  const handleEmailSend = async (user_id: number) => {
    await sendWelcomeEmailMutation({ user_id })
      .unwrap()
      .then((_) => {
        toast({
          variant: 'success',
          title: _.response,
        })
      })
      .catch((e) => {
        toast({
          variant: 'destructive',
          title: errorMessageHandling(e),
        })
      })
  }
  return (
    <>
      {/* {isLoading ? (
        <div className="w-full text-2xl text-center flex flex-col gap-2">
          // <Loader loader={isLoading} />
        </div>
      ) :  */}
      {/* ( */}
      <div className="h-full w-full flex flex-col ">
        <div className="flex md:justify-between xs:justify-center items-center hover:text-black text-black ">
          <h2 className="text-lg font-semibold xs:hidden md:block">
            Employee Information
          </h2>
          <div className="flex gap-2">
            {action === EActionPageRoutes.EDIT && (
              <div className="flex gap-2">
                <Button
                  type="submit"
                  className=" border-red-600 text-red-600 hover:bg-red-50 hover:text-red-600"
                  variant={'outline'}
                  onClick={() => handleEmailSend(Number(workerId))}
                  disabled={sendEmailIsLoading}
                >
                  {sendEmailIsLoading ? (
                    <i className="fa-solid fa-circle-notch fa-spin me-2"></i>
                  ) : (
                    <Mail className="me-2 w-4 h-4" />
                  )}
                  Send Access Email
                </Button>
              </div>
            )}
            {action === EActionPageRoutes.ADD && (
              <Button
                onClick={() => setOpen(true)}
                className=" border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-600 xs:text-nowrap"
                variant="outline"
              >
                <Upload className="me-2 w-4 h-4" /> Add Bulk Employees
              </Button>
            )}
          </div>
        </div>
        <hr className="my-1" />
        <div className="relative rounded-lg text-text w-full flex flex-col items-center justify-between">
          <Dialog
            open={open}
            onOpenChange={(state) => {
              if (!state) {
                setOpen(false) // Close the first modal when manually closed
              }
            }}
          >
            <DialogContent className="max-h-[80vh] overflow-y-auto z-[50]  backdrop-blur-none bg-opacity-20">
              <DialogHeader>
                <DialogTitle>
                  {bulkWorkers.length
                    ? 'Review & Edit Imported Workers'
                    : 'Add Multiple Employees'}
                </DialogTitle>
              </DialogHeader>
              <div className="flex justify-center">
                <CsvWorkerImport
                  onImport={(workers) => {
                    setBulkWorkers(workers)
                    setOpen(false) // Close the first modal
                    setIsImportModalOpen(true) // Open the second modal
                  }}
                />
              </div>
            </DialogContent>
          </Dialog>
          <WorkerImportModal
            isOpen={isImportModalOpen}
            onClose={() => {
              setIsImportModalOpen(false)
              setBulkWorkers([])
            }}
            workers={bulkWorkers}
            onSubmit={async (formData) => {
              console.log('eee::::', formData.workers, { bulkWorkers })
              setBulkWorkers(formData.workers)
              await handleBulkSubmit(formData.workers)
            }}
          />
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(
                action === EActionPageRoutes.ADD
                  ? onSubmitAdd
                  : action === EActionPageRoutes.EDIT
                    ? onSubmitEdit
                    : () => {}
              )}
              className="relative w-full justify-center items-end flex flex-col "
            >
              <div className="relative w-full justify-center items-start flex flex-col md:flex-row gap-4 p-1 pb-2">
                {/* First Col */}
                {/* <div className="flex-1 w-full md:basis-3/12 flex flex-col gap-2  rounded-lg shadow-md bg-white h-64 "> */}
                <div className="flex flex-col gap-2  rounded-md capitalize xs:w-full md:w-auto">
                  {/* <div className="font-semibold">Employee image</div> */}
                  {/* <Separator className="mb-3" /> */}
                  <ImageInput
                    key={1}
                    register={form.register('workerImage')}
                    placeholder={'Employee Image'}
                    accept={'.jpeg,.jpg,.png,.svg'}
                    reset={form.reset}
                    getValues={form.getValues}
                    setValue={form.setValue}
                    onChange={singleImageHandler}
                    onRemove={setOptimizeImageFile}
                    required={false}
                    style="w-60 h-60"
                  />
                </div>
                {/* </div> */}

                {/* Second Col */}
                <div className="flex-1 md:basis-9/12 flex flex-col gap-2  rounded-lg shadow-md bg-white xs:w-[95%] xs:m-auto md:w-full">
                  {action === EActionPageRoutes.ADD && (
                    <div className="flex flex-col gap-2 p-4 border border-gray-300 rounded-md capitalize hidden">
                      <div className="flex">
                        <span className="font-semibold ">
                          <i className="fa-solid fa-key mr-2" />
                        </span>
                        <span className="font-semibold ">worker password</span>
                      </div>
                      <Separator className="mb-3" />
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                value={field.value}
                                className="flex flex-col space-y-1"
                              >
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl>
                                    <RadioGroupItem value="SEND_LOGIN_EMAIL" />
                                  </FormControl>
                                  <FormLabel className=" capitalize">
                                    send login email{' '}
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <i className="fa-regular fa-circle-question cursor-pointer"></i>
                                        </TooltipTrigger>
                                        <TooltipContent className="break-words max-w-xs">
                                          <p>
                                            This option will send the worker an
                                            email with a link, which will allow
                                            them to set their password as well
                                            as verify their email.
                                          </p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  </FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl>
                                    <RadioGroupItem value="CREATE_TEMPORARY_PASSWORD" />
                                  </FormControl>
                                  <FormLabel className=" capitalize">
                                    create temporary password{' '}
                                    <TooltipProvider>
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <i className="fa-regular fa-circle-question cursor-pointer"></i>
                                        </TooltipTrigger>
                                        <TooltipContent className="break-words max-w-xs">
                                          <p>
                                            This will allow you to choose a
                                            password for the worker. Upon
                                            initial login, they will be prompted
                                            to change their own password. You
                                            can also choose to send them a login
                                            link as well.
                                          </p>
                                        </TooltipContent>
                                      </Tooltip>
                                    </TooltipProvider>
                                  </FormLabel>
                                </FormItem>
                                {form.watch('password') ===
                                  'CREATE_TEMPORARY_PASSWORD' && (
                                  <div className="w-1/3">
                                    <FormField
                                      control={form.control}
                                      name="temporaryPassword.newPassword"
                                      render={({ field }) => (
                                        <FormItem className="capitalize w-full">
                                          <FormLabel>
                                            new password{' '}
                                            <sup className="text-md text-red-500">
                                              *
                                            </sup>
                                          </FormLabel>
                                          <FormControl>
                                            <Input
                                              placeholder="Enter New Password"
                                              {...field}
                                            />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                    <FormField
                                      control={form.control}
                                      name="temporaryPassword.confirmPassword"
                                      render={({ field }) => (
                                        <FormItem className="capitalize w-full">
                                          <FormLabel>
                                            confirm password{' '}
                                            <sup className="text-md text-red-500">
                                              *
                                            </sup>
                                          </FormLabel>
                                          <FormControl>
                                            <Input
                                              placeholder="Enter confirm password"
                                              {...field}
                                            />
                                          </FormControl>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                    <FormField
                                      control={form.control}
                                      name="temporaryPassword.sendEmail"
                                      render={({ field }) => (
                                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 my-2">
                                          <FormControl>
                                            <Checkbox
                                              checked={field.value}
                                              onCheckedChange={field.onChange}
                                            />
                                          </FormControl>
                                          <div className="space-y-1 leading-none">
                                            <FormLabel>
                                              Send Login Email as well
                                            </FormLabel>
                                          </div>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                  </div>
                                )}
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl>
                                    <RadioGroupItem value="DONT_CREATE_PASSWORD_YET" />
                                  </FormControl>
                                  <FormLabel className=" capitalize">
                                    {`don't create password yet`}
                                  </FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-2 p-4 rounded-md capitalize xs:w-full">
                    <div className="flex gap-5 xs:flex-col md:flex-row w-full">
                      <div className="flex flex-col gap-2 flex-wrap lg:flex-nowrap xs:w-full md:w-[50%]">
                        <InputField
                          tabIndex={1}
                          control={form.control}
                          name="userDetails_firstName"
                          label="First Name"
                          placeholder=""
                          required
                        />
                        <InputField
                          tabIndex={3}
                          control={form.control}
                          name="contactInfo_email"
                          label="Email"
                          placeholder=""
                          required
                        />

                        {/* Toggle for other details */}
                        <button
                          type="button"
                          onClick={() => setShowMore(!showMore)}
                          className="text-sm text-blue-600 underline w-fit"
                        >
                          {showMore ? 'Hide More' : 'Show More'}
                        </button>

                        {/* Hidden Section */}
                        <div
                          className={`transition-all duration-300 ease-in-out ${
                            showMore
                              ? 'max-h-[500px] opacity-100'
                              : 'max-h-0 opacity-0'
                          }`}
                        >
                          <div className="flex items-center gap-3 xs:flex-col md:flex-row mt-2">
                            <div className="flex justify-evenly gap-2 flex-wrap lg:flex-nowrap w-full">
                              <div className="w-full">
                                <SearchableSelect
                                  name="userDetails_positions"
                                  options={positionOptions || positions}
                                  label="Role"
                                  positionsRefetch={positionRefetch}
                                  isAddRole={true}
                                />
                              </div>
                            </div>
                            <PhoneInputField
                              name="contactInfo_cellPhone"
                              label="Cell"
                              control={form.control}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 flex-wrap lg:flex-nowrap xs:w-full md:w-[50%]">
                        <InputField
                          control={form.control}
                          tabIndex={2}
                          name="userDetails_lastName"
                          label="Last Name"
                          placeholder=""
                          required
                        />

                        <InputField
                          tabIndex={4}
                          control={form.control}
                          name="userDetails_userName"
                          label="User Name"
                          placeholder=""
                          required
                        />
                        <div
                          className={`flex ${showMore ? 'md:justify-between xs:min-h-[80px] md:min-h-[105px]' : 'md:justify-end '} md:items-end  xs:w-full`}
                        >
                          {/* Hidden switches section */}
                          <div
                            className={`font-semibold flex h-10 md:gap-2 w-full transition-all duration-300 ${
                              showMore
                                ? 'opacity-100 md:max-h-[80px] xs:md:max-h-[100px]'
                                : 'md:opacity-0 md:max-h-0 md:hidden'
                            } md:overflow-hidden flex justify-between p-5`}
                          >
                            <FormField
                              control={form.control}
                              name="userStatus"
                              render={({ field }) => (
                                <FormItem className="flex xs:flex-col md:flex-row items-center justify-center">
                                  <div className="pt-1">
                                    <FormLabel>
                                      {form.getValues('userStatus')
                                        ? `Active`
                                        : `Active`}
                                      :
                                    </FormLabel>
                                  </div>
                                  <FormControl>
                                    <Switch
                                      className="bg-black"
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            {loginValue.admin_id === null && (
                              <FormField
                                control={form.control}
                                name="userMakeAdminStatus"
                                render={({ field }) => (
                                  <FormItem className="flex xs:flex-col md:flex-row items-center justify-center">
                                    <div className="pt-1">
                                      <FormLabel>
                                        {form.getValues('userMakeAdminStatus')
                                          ? `Admin`
                                          : `Admin`}
                                        :
                                      </FormLabel>
                                    </div>
                                    <FormControl>
                                      <Switch
                                        className="bg-black"
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                      />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            )}
                          </div>

                          {action === EActionPageRoutes.ADD && (
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                className="gap-2 items-center mt-5 bg-rose-500"
                                onClick={() => navigator('/admin/employees')}
                              >
                                Cancel
                              </Button>
                              <LoadingButton
                                loading={isLoading}
                                className="text-black mt-5 text-nowrap"
                              >
                                Add Employee
                              </LoadingButton>
                            </div>
                          )}

                          {action === EActionPageRoutes.EDIT && (
                            <div className="flex gap-2">
                              {userCourseData && userCourseData > 0 ? (
                                <DeleteButtonWithCourse />
                              ) : (
                                <DeleteButton
                                  isLoading={isLoading}
                                  setIsLoading={setIsLoading}
                                  handleDelete={handleDeleteWorker}
                                />
                              )}
                              <Button
                                type="submit"
                                className="text-black bg-gray-200"
                              >
                                Update
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full border mt-3 hidden">
                <Tabs
                  defaultValue={'1'}
                  className="w-full bg-transparent relative flex flex-col items-center justify-between"
                >
                  <div className="relative w-full flex items-center gap-2  justify-between px-2 md:px-0">
                    <Button
                      type="button"
                      disabled={rowContainer?.current?.scrollLeft === 0}
                      onClick={() =>
                        setScrollValue((previous: any) =>
                          Math.sign(previous) === -1 ? previous - 150 : 0 - 150
                        )
                      }
                      className="rounded-full text-black  md:hidden  h-10 w-10 text-center flex items-center justify-center"
                    >
                      <i className="fa-solid fa-arrow-left"></i>
                    </Button>
                    <TabsList
                      ref={rowContainer}
                      className="bg-white relative inline-flex md:flex justify-start px-6 overflow-x-scroll scrollcls rounded-none w-3/4  md:w-full"
                    >
                      <TabsTrigger className="bg-transparent" value={'1'}>
                        <i className="fa-solid fa-book"></i> &nbsp; Notes
                      </TabsTrigger>
                      <TabsTrigger className="bg-transparent" value={'2'}>
                        <i className="fa-solid fa-book"></i> &nbsp; Document
                      </TabsTrigger>
                    </TabsList>
                    <Button
                      onClick={() =>
                        setScrollValue((previous: any) =>
                          Math.sign(previous) != -1 ? previous + 150 : 0 + 150
                        )
                      }
                      type="button"
                      className="rounded-full text-black  md:hidden  h-10 w-10 text-center flex items-center justify-center"
                    >
                      {' '}
                      <i className="fa-solid fa-arrow-right"></i>
                    </Button>
                  </div>
                  <TabsContent value={'1'} className="w-full">
                    <div className="pb-2 px-4 w-54">
                      <FormField
                        control={form.control}
                        name="notes"
                        render={({ field }) => (
                          <FormItem className="capitalize w-full">
                            <FormControl>
                              <Input
                                className="border-b-4"
                                placeholder="Add a new note here"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </TabsContent>
                  <TabsContent
                    value={'2'}
                    className="flex justify-start w-full px-10"
                  >
                    <div className="flex-col  ">
                      {!form.watch('documents') && (
                        <Button
                          ref={documentButtonRef}
                          type="button"
                          onClick={() => documentButtonRef?.current?.click()}
                          className="absolute bottom-5 lg:bottom-11 right-0 mr-2 text-black"
                        >
                          Upload Document
                        </Button>
                      )}
                      <FileInputWithDisplay
                        key={1}
                        register={form.register('documents')}
                        placeholder={'Upload Documents'}
                        reset={form.reset}
                        accept={'.doc,.docx,.gif,.jpeg,.jpg,.pdf,.png'}
                        getValues={form.getValues}
                        setValue={form.setValue}
                        onChange={documentHandler}
                        onRemove={setOptimizeDocumentFile}
                        required={false}
                        simpleDisplay={true} // Simplified display for this component
                      >
                        <label
                          htmlFor="dropzone-file"
                          className="cursor-pointer"
                          ref={documentButtonRef}
                        >
                          <div
                            className="flex justify-center my-2 capitalize  text-gray-500"
                            onClick={(e) => {
                              e.preventDefault()
                              documentButtonRef?.current?.click()
                            }}
                          >
                            <div
                              className="flex justify-center my-2 capitalize  text-gray-500"
                              onClick={(e) => {
                                e.preventDefault()
                                documentButtonRef?.current?.click()
                              }}
                            >
                              select document
                            </div>
                          </div>
                        </label>
                      </FileInputWithDisplay>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </form>
          </Form>
        </div>
        <AssignedUsers
          modalProps={modalProps}
          setUserCourseDataProps={(arg0: number) => setUserCourseData(arg0)}
        />
      </div>

      {/* )} */}
    </>
  )
}

export default WorkerAction
