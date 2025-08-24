import { z } from 'zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../ui/form'
import { Separator } from '@radix-ui/react-select'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { useEffect, useRef, useState } from 'react'
import { Button } from '../../ui/button'
import {
  useGetUserQuery,
  useGetWorkerProfileQuery,
  useUpdatePasswordMutation,
  useUpdateProfileMutation,
  useUpdateWorkerProfileMutation,
} from '../../../app/services/api'
import { errorMessageHandling, isValidImageType } from '../../utils/helper'
import {
  uploadCognitoScromFile,
  uploadCognitoImage,
} from '../../utils/lib/s3Service'
import { toast } from '../../ui/use-toast'
import { useProfileStateContext } from './state-context/profile-state-context'
import { useLocation } from 'react-router-dom'
import { EActionPageRoutes } from '../../../app/types'
import { Card, CardContent, CardHeader } from '../../ui/card'
import { Tabs, TabsContent } from '../../ui/tabs'
import {
  Building,
  Mail,
  Phone,
  MapPin,
  Globe,
  Lock,
  Save,
  UserCog,
  ShieldCheck,
  Navigation,
  KeyRound,
  Loader2,
} from 'lucide-react'
import { Badge } from '../../ui/Badge'
import { ImageInput } from '../../ui/forms/file-inputs'
import { LoadingButton } from './../../ui/button/loading-button'
import InputField from '../../ui/forms/inputField'
import PasswordFieldWithToggle from './../../ui/forms/password-input'
import PhoneInputField from '../../ui/forms/phone-input/phone-input'
import { Input } from '../../ui/input'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'

// const ProfileUpdateSchema = z.object({
//   user_name: z.string().optional(),
//   first_name: z.string().min(1, 'First name is required'),
//   last_name: z.string().min(1, 'Last name is required'),
//   full_name: z.string().min(1).optional(),
//   email: z.string().email('Invalid email format'),
//   picture: z.string().optional(),
//   phone: z.string().min(1, 'Phone number is required'),
//   billing_country: z.string().min(1, 'Country is required'),
//   billing_state: z.string().min(1, 'State is required'),
//   billing_city: z.string().min(1, 'City is required'),
//   billing_address_1: z.string().min(1, 'Address line 1 is required'),
//   billing_address_2: z.string().optional(),
//   billing_postcode: z.string().min(2, 'Postcode must be at least 2 characters'),
//   user_company_name: z.string().optional(),
//   role_name: z.string().optional(),
// })
const { VITE_CLOUD_FRONT_URL } = import.meta.env
const PasswordUpdateSchema = z
  .object({
    old_password: z.string().min(8, 'Old password is required'),
    new_password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character'),
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords don't match",
    path: ['confirm_password'],
  })
// Helper function to extract action and user ID from the URL
const getActionAndUserId = (pathname: string) => {
  const regex = /(edit|view)\/(\d+)$/ // Match 'edit' or 'view' followed by a number
  const match = pathname.match(regex)

  if (match) {
    const action = match[1] as EActionPageRoutes
    const userId = Number(match[2])
    return { action, userId }
  }

  return { action: null, userId: -1 }
}
const EditUser = () => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const role = loginValue?.role?.toLowerCase() === 'admin' ? true : false
  const ProfileUpdateSchema = z
    .object({
      role_name: z.string().optional(),

      user_name: z.string().optional(),
      first_name: z
        .string()
        .min(2, 'First name must be at least 2 characters')
        .max(30, 'First name must be at most 30 characters')
        .regex(/^(?!.* {2,})[a-zA-Z0-9 ]+$/, {
          message:
            'Only letters, numbers, and single spaces are allowed (no double spaces)',
        })
        .transform((val) => val.trim()),
      last_name: z
        .string()
        .min(2, 'Last name must be at least 2 characters')
        .max(30, 'Last name must be at most 30 characters')
        .regex(/^(?!.* {2,})[a-zA-Z0-9 ]+$/, {
          message:
            'Only letters, numbers, and single spaces are allowed (no double spaces)',
        })
        .transform((val) => val.trim()),
      full_name: z.string().optional(),
      email: z.string().optional(),
      picture: z.string().optional(),
      phone: z.string().optional(),
      billing_country: z.string().optional(),
      billing_state: z.string().optional(),
      billing_city: z.string().optional(),
      billing_address_1: z.string().optional(),
      billing_address_2: z.string().optional(),
      billing_postcode: z.string().optional(),
      user_company_name: z.string().optional(),
    })
    .superRefine((data, ctx) => {
      const isAdmin = loginValue?.role?.toLowerCase() === 'admin'
      const isEmployee = loginValue?.role?.toLowerCase() === 'student'

      // If role is admin, make all fields (except optional ones) required
      if (isAdmin) {
        const requiredFields: (keyof typeof data)[] = [
          'first_name',
          'last_name',
          'email',
          'phone',
          'billing_country',
          'billing_state',
          'billing_city',
          'billing_address_1',
          'billing_postcode',
        ]

        requiredFields.forEach((field) => {
          if (!data[field]) {
            ctx.addIssue({
              path: [field],
              code: z.ZodIssueCode.custom,
              message: `${field.replace(/_/g, ' ')} is required`,
            })
          }
        })
      }

      // If role is employee, only first_name and last_name are required (already in base schema)
      // We can still validate here if needed
      if (isEmployee) {
        if (!data.first_name) {
          ctx.addIssue({
            path: ['first_name'],
            code: z.ZodIssueCode.custom,
            message: 'First name is required',
          })
        }
        if (!data.last_name) {
          ctx.addIssue({
            path: ['last_name'],
            code: z.ZodIssueCode.custom,
            message: 'Last name is required',
          })
        }
      }
    })

  const location = useLocation()
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [isFocused, setIsFocused] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  // Extract action and user ID using helper function
  const { action } = getActionAndUserId(location.pathname)

  const useUser_id: number = loginValue?.id ? loginValue?.id : -1

  const { setProfileProviderState } = useProfileStateContext()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [optimizeFileImage, setOptimizeImageFile] = useState<File | null>(null)

  // --- APIs ---
  const [updateUserProfile] = useUpdateProfileMutation()
  const [updatePassword, { isLoading }] = useUpdatePasswordMutation()
  const [updateWorkerProfile] = useUpdateWorkerProfileMutation()

  const { currentData, isFetching: queryLoading }: any =
    location.pathname.includes('admin/')
      ? useGetUserQuery(
          useUser_id
          // { refetchOnMountOrArgChange: true }
        )
      : useGetWorkerProfileQuery(
          useUser_id
          //  { refetchOnMountOrArgChange: true,}
        )
  const form = useForm<z.infer<typeof ProfileUpdateSchema>>({
    resolver: zodResolver(ProfileUpdateSchema),
    defaultValues: {
      user_name: '',
      full_name: '',
      first_name: '',
      last_name: '',
      picture: '',
      email: '',
      phone: '',
      billing_country: '',
      billing_state: '',
      billing_city: '',
      billing_address_1: '',
      billing_address_2: '',
      billing_postcode: '',
      user_company_name: '',
      role_name: '',
    },
  })

  const calculateFilledPercentage = (data: any): number => {
    // List all the fields to be checked
    const fields = [
      'user_name',
      'first_name',
      'last_name',
      'picture',
      'email',
      'phone',
      'billing_country',
      'billing_state',
      'billing_city',
      'billing_address_1',
      'billing_address_2',
      'billing_postcode',
      'user_company_name',
      'role_name',
    ]

    // Count the number of filled fields
    const filledCount = fields.reduce((count, field) => {
      return data[field] ? count + 1 : count
    }, 0)

    // Calculate the percentage
    const percentage = (filledCount / fields.length) * 100

    return percentage
  }

  useEffect(() => {
    if (currentData?.response) {
      const data = {
        user_name: currentData?.response?.main?.user_name || '',
        first_name: currentData?.response?.main?.first_name || '',
        last_name: currentData?.response?.main?.last_name || '',
        picture: currentData?.response?.main?.picture || '',
        email: currentData?.response?.main?.email || '',
        phone: currentData?.response?.main?.phone || '',
        billing_country: currentData?.response?.contact?.billing_country || '',
        billing_state: currentData?.response?.contact?.billing_state || '',
        billing_city: currentData?.response?.contact?.billing_city || '',
        billing_address_1:
          currentData?.response?.contact?.billing_address_1 || '',
        billing_address_2:
          currentData?.response?.contact?.billing_address_2 || '',
        billing_postcode:
          currentData?.response?.contact?.billing_postcode || '',
        user_company_name:
          currentData?.response?.main?.user_company_name ||
          currentData?.response?.contact?.billing_company ||
          '',
        role_name:
          currentData?.response?.main?.role_name ||
          loginValue.role === 'Customer'
            ? 'admin'
            : '',
      }
      form.reset(data)
      setProfileProviderState({ percentage: calculateFilledPercentage(data) })
    }
  }, [currentData?.response, form])

  const first_name = form.watch('first_name')
  const last_name = form.watch('last_name')
  useEffect(() => {
    form.setValue('full_name', `${first_name} ${last_name}`)
  }, [first_name, last_name, form])

  async function singleImageHandler(originalFile: File) {
    // const optimizedFile = await compressImage(originalFile);
    setOptimizeImageFile(originalFile)
  }

  const uploadOnS3Handler = async (originalFile: any, fileContent?: any) => {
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
        picture: '',
        file: '',
      }

      if (isImage) {
        nftSource.picture = `${VITE_CLOUD_FRONT_URL}/${response?.data as string}`
      } else {
        nftSource.file = `${VITE_CLOUD_FRONT_URL}/${response?.data as string}`
      }

      return nftSource
    } else {
      return console.log('Please Select Image')
    }
  }

  const handleUserProfileUpdate = (
    values: z.infer<typeof ProfileUpdateSchema>
  ) => {
    return updateUserProfile({
      user_id: useUser_id,
      main: {
        first_name: values.first_name,
        last_name: values.last_name,
        picture: values.picture,
        email: values.email,
        phone: values.phone,
      },
      contact: {
        billing_country: values.billing_country,
        billing_state: values.billing_state,
        billing_city: values.billing_city,
        billing_address_1: values.billing_address_1,
        billing_address_2: values.billing_address_2,
        billing_postcode: values.billing_postcode,
      },
    })
  }

  const handleWorkerProfileUpdate = (
    values: z.infer<typeof ProfileUpdateSchema>
  ) => {
    return updateWorkerProfile({
      user_id: useUser_id,
      main: {
        first_name: values.first_name?.trim() || '',
        last_name: values.last_name?.trim() || '',
        picture: values.picture,
        email: values.email?.trim() || '',
        phone: values.phone,
      },
      contact: {
        billing_country: values.billing_country,
        billing_state: values.billing_state,
        billing_city: values.billing_city,
        billing_address_1: values.billing_address_1,
        billing_address_2: values.billing_address_2,
        billing_postcode: values.billing_postcode,
      },
    })
  }

  const onSubmit = async (values: z.infer<typeof ProfileUpdateSchema>) => {
    setIsSubmitting(true)
    if (values.picture !== '' && optimizeFileImage) {
      const nftSource = await uploadOnS3Handler(optimizeFileImage)
      values.picture = nftSource ? nftSource?.picture : ''
    }
    const apiResult = location.pathname.includes('admin/user/')
      ? handleUserProfileUpdate(values)
      : handleWorkerProfileUpdate(values)

    apiResult
      .unwrap()
      .then(() => {
        toast({
          variant: 'success',
          title: 'Profile Updated.',
        })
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

  const passwordForm = useForm<z.infer<typeof PasswordUpdateSchema>>({
    resolver: zodResolver(PasswordUpdateSchema),
    defaultValues: {
      old_password: '',
      new_password: '',
      confirm_password: '',
    },
  })

  // Password Submit Handler
  const handlePasswordUpdate = async (
    values: z.infer<typeof PasswordUpdateSchema>
  ) => {
    try {
      const payload = {
        old_password: values.old_password,
        new_password: values.new_password,
      }
      await updatePassword({ id: useUser_id, ...payload }).unwrap()
      toast({
        variant: 'success',
        description: 'Password updated successfully',
      })
      passwordForm.reset() // Reset form after successful update
    } catch (error: any) {
      toast({
        variant: 'destructive',
        description:
          error?.data.response?.message || 'Failed to update password',
      })
    }
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value
    form.setValue('billing_address_1', input)

    if (input && window.google && window.google.maps) {
      const autocompleteService =
        new window.google.maps.places.AutocompleteService()
      autocompleteService.getPlacePredictions(
        { input, types: ['address'] },
        (predictions, status) => {
          if (
            status === window.google.maps.places.PlacesServiceStatus.OK &&
            predictions
          ) {
            setSuggestions(predictions)
          } else {
            setSuggestions([])
          }
        }
      )
    }
  }

  const handleSelectSuggestion = (placeId: string) => {
    if (window.google && window.google.maps) {
      const placesService = new window.google.maps.places.PlacesService(
        document.createElement('div')
      )
      placesService.getDetails({ placeId }, async (place, status) => {
        if (
          status === window.google.maps.places.PlacesServiceStatus.OK &&
          place
        ) {
          const addressObj = {
            billing_address_1: '',
            billing_city: '',
            billing_state: '',
            billing_postcode: '',
            billing_country: '',
          }

          place.address_components?.forEach((component) => {
            const type = component.types[0]
            switch (type) {
              case 'street_number':
                addressObj.billing_address_1 += component.long_name + ' '
                break
              case 'route':
                addressObj.billing_address_1 += component.long_name
                break
              case 'locality':
                addressObj.billing_city = component.long_name
                break
              case 'administrative_area_level_1':
                addressObj.billing_state = component.short_name
                break
              case 'postal_code':
                addressObj.billing_postcode = component.long_name
                break
              case 'country':
                addressObj.billing_country = component.long_name
                break
              default:
                break
            }
          })

          // Set form values
          form.setValue(
            'billing_address_1',
            addressObj.billing_address_1.trim()
          )
          form.setValue('billing_city', addressObj.billing_city)
          form.setValue('billing_state', addressObj.billing_state)
          form.setValue('billing_postcode', addressObj.billing_postcode)
          form.setValue('billing_country', addressObj.billing_country)

          // Trigger validation
          await Promise.all([
            form.trigger('billing_address_1'),
            form.trigger('billing_city'),
            form.trigger('billing_state'),
            form.trigger('billing_postcode'),
            form.trigger('billing_country'),
          ])

          setSuggestions([])
          setIsFocused(false)
        }
      })
    }
  }

  return (
    <>
      {queryLoading ? (
        <div className="h-[90vh] flex items-center justify-center bg-white font-sans">
          <div className="text-center">
            <div className="w-16 h-16 border-8 border-gray-300 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
            <div className="mt-5 text-gray-600 text-base">Loading...</div>
          </div>
        </div>
      ) : (
        <Card className="w-full backdrop-blur-sm py-3 bg-white ">
          <Tabs defaultValue="profile" className="w-full ">
            <Separator />
            <CardContent className="">
              <Form {...form}>
                <form id="profile-form" onSubmit={form.handleSubmit(onSubmit)}>
                  <TabsContent value="profile" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Profile Image Column */}
                      <div className="md:col-span-1 space-y-4">
                        <div className="w-full flex flex-col gap-4">
                          <ImageInput
                            key={1}
                            {...form.register('picture')}
                            register={form.register('picture')}
                            placeholder="Profile Image"
                            accept=".jpeg,.jpg,.png,.svg"
                            getValues={form.getValues}
                            setValue={form.setValue}
                            onChange={singleImageHandler}
                            onRemove={() => setOptimizeImageFile(null)}
                            required={false}
                            style="w-72 h-72"
                          />
                        </div>
                        <div className="bg-muted/30 rounded-lg p-2 space-y-3 shadow-md">
                          <h3 className="font-medium flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 " />
                            Account Status
                          </h3>
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">
                                Role
                              </span>
                              <Badge
                                // variant="outline"
                                className="bg-black border-black/20 capitalize"
                              >
                                {form.getValues('role_name')}
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">
                                Company
                              </span>
                              <span className="text-sm font-medium capitalize">
                                {form.getValues('user_company_name')}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">
                                Username
                              </span>
                              <span className="text-sm font-medium">
                                {form.getValues('user_name')}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">
                                Email
                              </span>
                              <span className="text-sm font-medium">
                                {form.getValues('email')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Account Details Column */}
                      <div className="md:col-span-2 border p-4 rounded-md shadow-md space-y-4">
                        <div className="">
                          <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                            <div className="flex justify-between w-full items-center xs:flex-wrap sm:flex-nowrap gap-3">
                              <div className="flex items-center gap-2">
                                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-200">
                                  <UserCog className="h-4 w-4" />
                                </div>
                                <h3 className="text-lg font-semibold tracking-tight text-gray-900">
                                  Account Details
                                </h3>
                              </div>
                              <CardHeader className="p-0 flex xs:w-full sm:w-fit">
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 ">
                                  {(action === EActionPageRoutes.ADD ||
                                    action === EActionPageRoutes.EDIT) && (
                                    <div className="flex items-center gap-3 justify-center">
                                      <Button
                                        type="submit"
                                        form="profile-form"
                                        disabled={isSubmitting}
                                        className="bg-black text-nowrap"
                                      >
                                        {isSubmitting ? (
                                          <>
                                            <span className="animate-spin mr-2">
                                              ⟳
                                            </span>
                                            Saving...
                                          </>
                                        ) : (
                                          <>
                                            <Save className="h-4 w-4 mr-2" />
                                            {action === EActionPageRoutes.EDIT
                                              ? 'Update Profile'
                                              : 'Save Profile'}
                                          </>
                                        )}
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </CardHeader>
                            </div>
                          </div>
                          {/* <hr className='my-2'/> */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 m-t-4">
                            <InputField
                              control={form.control}
                              name="first_name"
                              label="First Name"
                              placeholder="First name"
                              required
                            />

                            <InputField
                              control={form.control}
                              name="last_name"
                              label="Last Name"
                              placeholder="Last name"
                              required
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-200">
                            <Phone className="h-5 w-5" />
                          </div>
                          <h3 className="text-lg font-semibold tracking-tight text-gray-900">
                            Contact Information
                          </h3>
                        </div>
                        <div className="bg-gradient-to-b from-white to-gray-50/50 animate-fadeIn">
                          {/* Section Header */}
                          <div
                            className="grid grid-col-2 md:grid-cols-2 gap-x-4 w-full"
                            ref={wrapperRef}
                          >
                            {/* Left Column */}
                            <div className="space-y-4 w-full">
                              <FormField
                                control={form.control}
                                name="billing_address_1"
                                render={({ field }) => (
                                  <FormItem className="relative">
                                    <FormLabel className="text-sm font-medium text-gray-700">
                                      Address Line 1{' '}
                                      {role && (
                                        <sup className="text-md text-red-500">
                                          *
                                        </sup>
                                      )}
                                    </FormLabel>
                                    <FormControl>
                                      <div className="relative group">
                                        <Input
                                          {...field}
                                          placeholder="Street address"
                                          onChange={(e) => {
                                            field.onChange(e)
                                            handleInputChange(e)
                                          }}
                                          onFocus={() => setIsFocused(true)}
                                          className="pl-10 h-9 border-gray-300 bg-white rounded-lg transition-all duration-200 
                           shadow-sm hover:shadow-md focus:border-primary focus:ring-1 focus:ring-primary 
                           focus:shadow-md group-hover:border-gray-400"
                                        />
                                        <div
                                          className={`absolute left-3 top-1 p-1 rounded-full transition-colors duration-200 
                              ${field.value ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}`}
                                        >
                                          <MapPin className="h-5 w-5 text-slate-400" />
                                        </div>

                                        {isLoading && (
                                          <div className="absolute right-3 top-1">
                                            <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />
                                          </div>
                                        )}

                                        {field.value && !isLoading && (
                                          <div
                                            className="absolute right-3 top-2 h-5 w-5 bg-primary/10 rounded-full flex items-center justify-center
                                transform transition-all duration-200 scale-100 opacity-100"
                                          >
                                            <div className="h-2 w-2 bg-slate-400 rounded-full" />
                                          </div>
                                        )}
                                      </div>
                                    </FormControl>

                                    {suggestions.length > 0 && isFocused && (
                                      <div
                                        className="absolute z-10 w-full mt-1 bg-white shadow-lg rounded-lg border border-gray-200 overflow-hidden
                           transform transition-all duration-200 origin-top opacity-100 translate-y-0"
                                      >
                                        <div className="py-1 max-h-60 overflow-y-auto scrollbar-thin">
                                          {suggestions.map((suggestion) => (
                                            <div
                                              key={suggestion.place_id}
                                              className="group"
                                              onClick={() =>
                                                handleSelectSuggestion(
                                                  suggestion.place_id
                                                )
                                              }
                                            >
                                              <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors relative overflow-hidden">
                                                <div className="absolute left-0 top-0 h-full w-1 bg-primary transform scale-y-0 group-hover:scale-y-100 transition-transform duration-200" />
                                                <div className="flex items-start gap-3">
                                                  <div className="p-1 rounded-full bg-gray-100 group-hover:bg-primary/10 transition-colors">
                                                    <MapPin className="h-4 w-4 text-gray-500 group-hover:text-primary transition-colors" />
                                                  </div>
                                                  <div>
                                                    <p className="text-sm font-medium text-gray-900 group-hover:text-primary transition-colors">
                                                      {
                                                        suggestion
                                                          .structured_formatting
                                                          .main_text
                                                      }
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                                      {
                                                        suggestion
                                                          .structured_formatting
                                                          .secondary_text
                                                      }
                                                    </p>
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    <FormMessage className="text-xs mt-1" />
                                  </FormItem>
                                )}
                              />

                              <InputField
                                control={form.control}
                                name="billing_country"
                                label="Country"
                                placeholder="Select your country"
                                icon={Globe}
                                required={role}
                              />

                              <div className="grid grid-cols-2 gap-4">
                                <InputField
                                  control={form.control}
                                  name="billing_state"
                                  label="State"
                                  placeholder="State/Province"
                                  icon={Building}
                                  required={role}
                                />

                                <InputField
                                  control={form.control}
                                  name="billing_city"
                                  label="City"
                                  placeholder="City"
                                  icon={Navigation}
                                  required={role}
                                />
                              </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">
                              <InputField
                                control={form.control}
                                name="billing_address_2"
                                label="Address Line 2"
                                placeholder="Apartment, suite, unit, etc."
                                icon={Building}
                              />

                              <InputField
                                control={form.control}
                                name="billing_postcode"
                                label="Postal Code"
                                placeholder="Postal/ZIP code"
                                icon={Mail}
                                required={role}
                              />

                              {/* Add your PhoneInputField component here */}
                              <PhoneInputField
                                name="phone"
                                label="Phone"
                                control={form.control}
                                required={role}
                              />
                            </div>
                          </div>
                          {/* </div> */}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </form>
              </Form>
              <div className="w-full flex justify-end">
                <div className="bg-white p-4 rounded-md shadow-md border border-gray-100 xs:w-full md:w-[66%] mt-5">
                  <div className="flex items-center gap-3 pb-2 border-b border-gray-100 mt-2">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-200">
                      <KeyRound className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-gray-900">
                      Update Password
                    </h3>
                  </div>

                  <Form {...passwordForm}>
                    <form
                      onSubmit={passwordForm.handleSubmit(handlePasswordUpdate)}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <PasswordFieldWithToggle
                          control={passwordForm.control}
                          name="old_password"
                          label="Current Password"
                          placeholder="Enter current password"
                          required
                        />

                        <PasswordFieldWithToggle
                          control={passwordForm.control}
                          name="new_password"
                          label="New Password"
                          placeholder="Enter new password"
                          required
                        />

                        <PasswordFieldWithToggle
                          control={passwordForm.control}
                          name="confirm_password"
                          label="Confirm Password"
                          placeholder="Confirm new password"
                          required
                        />
                      </div>

                      <div className="flex justify-end">
                        <LoadingButton
                          loading={isLoading}
                          className="bg-black hover:bg-purple-700 text-white shadow-sm transition-all duration-200"
                        >
                          <Lock className="h-4 w-4 mr-2" />
                          Update Password
                        </LoadingButton>
                      </div>
                    </form>
                  </Form>
                </div>
              </div>
            </CardContent>
          </Tabs>
        </Card>
      )}
    </>
  )
}

export default EditUser
;('use client')

import type React from 'react'

import { Sheet, SheetContent, SheetHeader, SheetTrigger } from '../../ui/sheet'

interface EditUserSheetProps {
  children: React.ReactNode
  userId?: number
}

export function EditUserSheet({ children }: EditUserSheetProps) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent
        side="right"
        className="w-full xs:max-w-[100vw] sm:max-w-[100vw] md:max-w-[90vw] lg:max-w-[90vw] xl:max-w-[80vw] p-0 overflow-y-auto rounded-[40px]"
      >
        <SheetHeader className="sticky top-0 bg-white z-10 border-b px-6 py-4 flex flex-row items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            {/* <h2 className="text-lg font-semibold">My Account</h2> */}
            <Button
              className="bg-gray-200 text-black text-nowrap gap-2"
              onClick={() => setOpen(false)}
            >
              {' '}
              <i className="fa-solid fa-left-long text-lg"></i> Go Back
            </Button>
            <i className="fa-solid fa-user"></i>{' '}
            <span className="font-bold text-gray-500 flex items-center">
              Edit Profile
            </span>
          </div>
        </SheetHeader>
        <div className="mt-6">
          <EditUser />
        </div>
      </SheetContent>
    </Sheet>
  )
}
