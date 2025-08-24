import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../ui/form'
import { Card } from '../../ui/card'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { FileInputWithDisplay, ImageInput } from '../../ui/forms/file-inputs'
// import { Progress } from '../../ui/progress'
import { Badge } from '../../ui/Badge'

// import { Building2, FileText, Search, Users, Plus } from 'lucide-react'

import { useEffect, useRef, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '../../ui/dialog'
import { Checkbox } from '../../ui/checkbox'
import { PhoneInput } from 'react-international-phone'
import { useStateContext } from './components/state-management/add-type-location'
import { toast } from '../../ui/use-toast'
import { useNavigate, useParams } from 'react-router-dom'
import { ILocationRequest } from '../../../app/services/location-and-division/type'
import {
  useCreateLocationMutation,
  useGetDivisionsQuery,
  // useGetLocationQuery,
  useGetLocationWithUserRolesQuery,
  useUpdateLocationMutation,
} from '../../../app/services/location-and-division'

import SearchableSelect from '../../utils/searchableSelect'
import { isValidImageType } from '../../utils/helper'
import {
  uploadCognitoFile1,
  uploadCognitoImage,
} from '../../utils/lib/s3Service'
import { useGetEmergencyRolesQuery } from '../../../app/services/api'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../ui/table'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
import { Plus, Users } from 'lucide-react'
import { Separator } from '../../ui/separator'

const selectionSchema = z.object({
  label: z.string(),
  ref: z.string(),
})
const formSchema = z.object({
  division: selectionSchema.optional(),
  streetAddress: z.string().optional(),
  suite: z.string().optional(),
  city: z.string().optional(),
  provinceState: z.string().optional(),
  country: z.string().optional(),
  postalZipCode: z.string().optional(),
  phoneNumber: z.string().optional(),
  faxNumber: z.string().optional(),
  emergencyNumber: z.string().optional(),
  locationImage: z.string().optional(),
  documents: z.string().optional(),
})

const emergencyContactSchema = z.object({
  employee: selectionSchema.optional(),
  emergencyRoles: z
    .array(
      z.object({
        selected: z.boolean(),
        id: z.number(),
        role: z.string(),
        icon: z.string().optional(),
        created_at: z.string().optional(),
        updated_at: z.string().nullable().optional(),
        is_deleted: z.boolean().optional(),
      })
    )
    .optional(),
})

// type EmergencyRole = {
//   id: number
//   role: string
//   selected: boolean
//   icon?: string
// }

// type UserRoles = {
//   [userId: string]: EmergencyRole[]
// }

// interface EmergencyContactState {
//   employee?: { label: string; ref: string }
//   emergencyRoles: EmergencyRole[]
// }

export default function LocationOverview() {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const { id, action } = useParams()
  const navigate = useNavigate()

  // const {
  //   currentData: location,
  //   refetch,
  //   isLoading,
  // } = useGetLocationQuery(id ? { id } : {})

  const {
    currentData: locationWithUserRoles,
    refetch,
    isLoading,
  } = useGetLocationWithUserRolesQuery(id ? { id } : {})

  console.log({ locationWithUserRoles })

  const [optimizeDocumentFile, setOptimizeDocumentFile] = useState<File | null>(
    null
  )
  let leader_id: number = 0
  if (window.location.pathname.includes('admin')) {
    leader_id = loginValue.id
  }
  // const [filters, setFilters] = useState(initialFilters)
  const { currentData: emergencyRolesData } = useGetEmergencyRolesQuery(
    {},
    { refetchOnMountOrArgChange: true }
  )
  const { currentData: divisions, isLoading: getQueryLoading } =
    useGetDivisionsQuery(
      {
        ...(leader_id !== null
          ? { createdBy: leader_id }
          : { createdBy: loginValue.id }),
      },
      { refetchOnMountOrArgChange: true }
    )

  const documentButtonRef = useRef<any>()

  const documentHandler = async (originalFile: File) => {
    setOptimizeDocumentFile(originalFile)
  }

  const divisionOptions = divisions?.response?.data?.map((division: any) => ({
    label: division.name,
    ref: String(division.id),
  }))
  let division: undefined | z.infer<typeof selectionSchema> = undefined
  divisionOptions?.forEach((_: any) => {
    // console.log({ _ }, locationWithUserRoles?.response?.location.division)
    if (_.ref === locationWithUserRoles?.response?.location?.division)
      division = _
  })

  const workersOptions = locationWithUserRoles?.response?.workers
    ? locationWithUserRoles?.response?.workers.map((worker: any) => ({
        label: worker.full_name,
        ref: String(worker.user_id),
      }))
    : []

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: locationWithUserRoles?.response?.location
      ? {
          locationImage:
            locationWithUserRoles?.response?.location?.locationImage || '',
          documents: locationWithUserRoles?.response?.location.documents || '',
          division: locationWithUserRoles?.response?.location.division
            ? {
                label: locationWithUserRoles.response?.location.division,
                ref: locationWithUserRoles.response?.location.divisionRef || '',
              }
            : undefined,
          streetAddress:
            locationWithUserRoles?.response?.location.address || '',
          suite: locationWithUserRoles?.response?.location.areaName || '',
          city: locationWithUserRoles?.response?.location.city || '',
          provinceState:
            locationWithUserRoles?.response?.location.provinceOrState || '',
          country: locationWithUserRoles?.response?.location.country || '',
          postalZipCode:
            locationWithUserRoles?.response?.location.postalZipCode || '',
          phoneNumber: locationWithUserRoles?.response?.location.phoneNumber
            ? String(locationWithUserRoles?.response?.location.phoneNumber)
            : '',
          faxNumber: locationWithUserRoles?.response?.location.faxNumber
            ? String(locationWithUserRoles?.response?.location.faxNumber)
            : '',
          emergencyNumber: locationWithUserRoles?.response?.location
            .emergencyNumber
            ? String(locationWithUserRoles?.response?.location.emergencyNumber)
            : '',

          // phoneNumber: '',
          // faxNumber: '',
          // emergencyNumber: '',
        }
      : {},
  })

  console.log('form:::', form.watch())
  const [optimizeFileImage, setOptimizeImageFile] = useState<File | null>(null)
  const { setAddLocationTypeProviderState, addLocationTypeProviderState } =
    useStateContext()
  const [createLocation] = useCreateLocationMutation()
  const [updateLocation] = useUpdateLocationMutation()

  // const [modalData, setModalData] = useState<z.infer<
  //   typeof emergencyContactSchema
  // > | null>(null)

  // setModalData(null)
  const [userRoles, setUserRoles] = useState<any>()
  // const [openSource, setOpenSource] = useState(false)

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setAddLocationTypeProviderState((prev) => ({
      ...prev,
      isSubmitting: true,
    }))

    if (!addLocationTypeProviderState.name && action === 'add') {
      toast({
        variant: 'destructive',
        title: 'Location name is required.',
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
      // Upload images/documents if provided
      const uploadFile = async (
        file: File | undefined
      ): Promise<string | undefined> =>
        file ? (await uploadOnS3Handler(file))?.file : undefined

      if (values.locationImage) {
        values.locationImage = await uploadFile(optimizeFileImage || undefined)
      }
      if (values.documents) {
        values.documents = await uploadFile(optimizeDocumentFile || undefined)
      }
      console.log({ values })
      // Prepare payload
      const preparePayload = (): ILocationRequest => ({
        name: addLocationTypeProviderState.name || '',
        createdBy: leader_id,
        locationImage: values.locationImage || undefined,
        documents: values.documents || undefined,
        division: values.division?.ref || '',
        type: 'location',
        areaName: values.streetAddress || '',
        address: values.suite || '',
        city: values.city || '',
        provinceOrState: values.provinceState || '',
        country: values.country || '',
        postalCode: values.postalZipCode || '',
        // phoneNumber: parseInt(
        //   values.phoneNumber?.replace(/\D/g, '') || '0',
        //   10
        // ),
        // faxNumber: parseInt(values.faxNumber?.replace(/\D/g, '') || '0', 10),
        // emergencyNumber: parseInt(
        //   values.emergencyNumber?.replace(/\D/g, '') || '0',
        //   10
        // ),
        phoneNumber: values.phoneNumber || '',
        faxNumber: values.faxNumber || '',
        emergencyNumber: values.emergencyNumber || '',
        emergencyRoles: userRoles?.flatMap((worker: any) =>
          worker.roles
            .filter((role: any) => role.selected)
            .map((role: any) => ({
              id: role.role_id, // ✅ DTO expects 'id'
              role: role.role, // ✅ DTO expects 'role'
              selected: true, // ✅ Optional based on your needs
              user_id: worker.user_id,
            }))
        ),
        userId: String(loginValue.id),
      })

      let response

      if (action === 'add') {
        response = await createLocation(preparePayload()).unwrap()
        refetch()
      } else if (action === 'edit') {
        const updatePayload = { id: id ?? '', payload: preparePayload() }
        console.log({ updatePayload })
        response = await updateLocation(updatePayload).unwrap()
        refetch()
      }

      if (response) {
        navigate('/admin/locations')
        toast({
          variant: 'success',
          title:
            action === 'add'
              ? 'Location added successfully!'
              : 'Location updated successfully!',
        })
      }

      form.reset()
    } catch (err: any) {
      console.error(
        `Error ${action === 'add' ? 'creating' : 'updating'} location:`,
        err
      )
      toast({
        variant: 'destructive',
        title: `Failed to ${action === 'add' ? 'add' : 'update'} location.`,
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

  async function singleImageHandler(originalFile: File) {
    setOptimizeImageFile(originalFile)
  }
  const [isOpen, setIsOpen] = useState(false)
  const modalForm = useForm<z.infer<typeof emergencyContactSchema>>({
    resolver: zodResolver(emergencyContactSchema),
    defaultValues: {
      employee: locationWithUserRoles?.response?.workers?.length
        ? {
            label: locationWithUserRoles?.response?.workers[0]?.full_name,
            ref: String(locationWithUserRoles?.response?.workers[0]?.user_id),
          }
        : undefined,
      emergencyRoles:
        emergencyRolesData?.response?.map((role: any) => {
          const hasRole =
            locationWithUserRoles?.response?.workers &&
            locationWithUserRoles?.response?.workers[0]?.roles.some(
              (workerRole: any) =>
                workerRole.role_id === role.id && workerRole.selected
            )
          return { ...role, selected: !!hasRole }
        }) || [],

      // emergencyRolesData?.response?.map((role: any) => ({
      //   id: role?.id,
      //   role: role?.role,
      //   icon: role?.icon,
      //   selected: role?.selected, // Set default selection state here
      // })) || [],
      // emergencyRoles: [],
    },
  })

  useEffect(() => {
    if (locationWithUserRoles?.response?.workers) {
      const initialUserRoles = locationWithUserRoles.response.workers.map(
        (worker: any) => ({
          ...worker,
          roles: worker.roles.map((role: any) => ({
            role_id: role.role_id,
            selected: role.selected,
            role: role.role,
            icon: role.icon,
          })),
        })
      )
      setUserRoles(initialUserRoles)
    }
  }, [locationWithUserRoles])

  // useEffect(() => {
  //   const subscription = modalForm.watch((value, { name }) => {
  //     if (name === 'employee') {
  //       const selectedWorker = locationWithUserRoles?.response?.workers?.find(
  //         (worker: any) => String(worker.user_id) === value.employee?.ref
  //       )

  //       const updatedRoles = emergencyRolesData?.response?.map((role) => ({
  //         ...role,
  //         selected:
  //           selectedWorker?.roles?.some(
  //             (workerRole: any) =>
  //               workerRole.role_id === role.id && workerRole.selected
  //           ) || false,
  //       }))

  //       modalForm.setValue('emergencyRoles', updatedRoles || [])
  //     }
  //   })

  //   return () => subscription.unsubscribe()
  // }, [modalForm.watch, emergencyRolesData, locationWithUserRoles])

  const uploadOnS3Handler = async (originalFile: any) => {
    if (originalFile?.name) {
      const isImage = isValidImageType(originalFile?.type)

      let response
      if (isImage) response = await uploadCognitoImage(originalFile)
      else
        response = await uploadCognitoFile1(
          originalFile,
          'document',
          String(id)
        )

      // const response = await uploadFile(optimizeFile);
      if (!response?.success)
        return console.log('response.message', response?.message)

      const nftSource = {
        file: '',
      }

      nftSource.file = response?.data as string

      return nftSource
    } else {
      return console.log('Please Select file')
    }
  }
  // const onModalSubmit = (values: z.infer<typeof emergencyContactSchema>) => {
  //   console.log({ values })
  //   const allRoles = emergencyRolesData?.response?.map((role) => {
  //     const updatedRole = values.emergencyRoles?.find((r) => r.id === role.id)
  //     return {
  //       ...role,
  //       selected: updatedRole ? updatedRole.selected : false, // Set selected to true/false
  //     }
  //   })
  //   console.log({ allRoles }, values)

  //   setIsOpen(false)
  //   setModalData({ ...values, emergencyRoles: allRoles })
  //   refetch()
  // }

  const onModalSubmit = (values: z.infer<typeof emergencyContactSchema>) => {
    const updatedUserRoles = userRoles.map((worker: any) =>
      worker.user_id === Number(values?.employee?.ref)
        ? {
            ...worker,
            roles: values?.emergencyRoles?.map((role) => ({
              role_id: role.id,
              selected: role.selected,
              role: role.role,
              icon: role.icon,
            })),
          }
        : worker
    )
    setUserRoles(updatedUserRoles)
    setIsOpen(false)
  }

  useEffect(() => {
    if (location) {
      form.reset({
        locationImage:
          locationWithUserRoles?.response?.location?.location_image || '',
        documents: locationWithUserRoles?.response?.location?.documents || '',
        division: locationWithUserRoles?.response?.location?.division
          ? division
          : undefined,
        streetAddress: locationWithUserRoles?.response?.location?.address || '',
        suite: locationWithUserRoles?.response?.location?.area_name || '',
        city: locationWithUserRoles?.response?.location?.city || '',
        provinceState:
          locationWithUserRoles?.response?.location?.province_or_state || '',
        country: locationWithUserRoles?.response?.location?.country || '',
        postalZipCode:
          locationWithUserRoles?.response?.location?.postal_code || '',
        phoneNumber: locationWithUserRoles?.response?.location?.phone_number
          ? String(locationWithUserRoles?.response?.location.phone_number)
          : //  `${locationWithUserRoles?.response.location.phone_number}`
            '',
        faxNumber: locationWithUserRoles?.response?.location?.fax_number
          ? String(locationWithUserRoles?.response?.location.fax_number)
          : //  `${locationWithUserRoles?.response.location.fax_number}`
            '',
        emergencyNumber: locationWithUserRoles?.response?.location
          ?.emergency_number
          ? String(locationWithUserRoles?.response?.location.emergency_number)
          : //  `${locationWithUserRoles?.response.location.emergency_number}`
            '',
      })
      modalForm.reset({
        employee: locationWithUserRoles?.response?.workers?.length
          ? {
              label: locationWithUserRoles?.response.workers[0].full_name,
              ref: String(locationWithUserRoles?.response.workers[0].user_id),
            }
          : undefined,
        emergencyRoles:
          emergencyRolesData?.response?.map((role: any) => ({
            id: role?.id,
            role: role?.role,
            selected: role?.selected, // Set default selection state here
          })) || [],
      })
      if (action === 'add') {
        setAddLocationTypeProviderState((prev) => ({
          ...prev,
          name: '',
        }))
      } else {
        setAddLocationTypeProviderState((prev) => ({
          ...prev,
          name: locationWithUserRoles?.response?.location?.name,
        }))
      }
    }
    refetch()
  }, [locationWithUserRoles?.response])
  function createParams(
    array: Array<Record<string, any>>,
    key: string
  ): string {
    if (!Array.isArray(array) || !key) return ''

    // Extract the values for the given key and encode them for URL safety
    const params = array
      .map((item) => (item[key] ? encodeURIComponent(item[key]) : null))
      .filter((value) => value !== null) // Remove null values
      .join(',')

    return `?${key}=${params}`
  }

  const handleEditWorker = (worker: any) => {
    const emergencyRoles = emergencyRolesData?.response?.map((role) => ({
      ...role,
      selected: worker.roles.some(
        (wr: any) => wr.role_id === role.id && wr.selected
      ),
    }))

    modalForm.reset({
      employee: {
        label: worker.full_name,
        ref: String(worker.user_id),
      },
      emergencyRoles,
    })
    setIsOpen(true)
  }

  const params = createParams(
    locationWithUserRoles?.response?.workers || [],
    'user_id'
  )
  console.log({ params }, { getQueryLoading })
  console.log({ isOpen })
  console.log({ userRoles })
  return (
    //  { isLoading}

    !isLoading ? (
      <div className="flex flex-col lg:flex-row justify-between w-full bg-gray-100">
        <div className="p-4 lg:w-[65%] flex flex-col gap-5">
          {/* <div className="flex justify-between">
            <p className="font-semibold">CURRENT COMPLIANCE</p>
            <div className="flex items-center flex-col w-[80%]">
              <Progress value={1} className="h-5" />
              <div className="text-sm text-gray-500">1% COMPLIANCE</div>
            </div>
          </div> */}

          <div>
            <h3 className=" font-semibold">ADMINISTRATION & ONGOING TASKS</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3">
              <div
                className="flex items-center gap-2 border h-16 rounded-2xl px-2 bg-white cursor-pointer"
                onClick={() => navigate(`/admin/workers${params}`)}
              >
                <Users className="h-5 w-5" />
                <span>Workers</span>
                <Badge className="text-black hover:bg-yellow-400">
                  {locationWithUserRoles?.response?.workersCount || 0}{' '}
                </Badge>
              </div>
              {/* <div className="flex items-center gap-2 border h-16 rounded-2xl px-2 bg-white">
                <Building2 className="h-5 w-5" />
                <span>Assets</span>
              </div>
              <div className="flex items-center gap-2 border h-16 rounded-2xl px-2 bg-white">
                <Search className="h-5 w-5" />
                <span>Inspections</span>
              </div>
              <div className="flex items-center gap-2 border h-16 rounded-2xl px-2 bg-white">
                <FileText className="h-5 w-5" />
                <span>Other Forms</span>
                <Badge variant="destructive">1</Badge>
              </div> */}
            </div>
          </div>

          {locationWithUserRoles?.response?.workersCount &&
          locationWithUserRoles?.response?.workersCount > 0 ? (
            <div className="p-0">
              <h3 className="font-semibold">EMERGENCY CONTACTS</h3>

              {/* <CardContent className="flex justify-between items-center border p-2 px-2 rounded-2xl mt-2 bg-white">
                {!emergencyRolesData?.response?.length && (
                  <p className="text-sm text-muted-foreground">
                    There are currently no emergency contacts for this location
                  </p>
                )}

                
              </CardContent> */}
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    // disabled={
                    //   (locationWithUserRoles?.response?.workers?.length ?? 0) === 0
                    // }
                    className={` ${emergencyRolesData?.response?.length ? 'hidden' : ''}  `}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md z-[999999999999999999]">
                  <DialogHeader>
                    <DialogTitle>Add Emergency Contact</DialogTitle>
                  </DialogHeader>
                  <Form {...modalForm}>
                    <form
                      onSubmit={modalForm.handleSubmit(onModalSubmit)}
                      className="space-y-4"
                    >
                      <SearchableSelect
                        positionsRefetch={() => ({})}
                        name="employee"
                        options={
                          workersOptions?.length
                            ? workersOptions
                            : [{ label: 'not found', ref: '1000000000' }]
                        }
                        label="Employee"
                        required={false}
                        defaultValue={{ label: '', ref: '' }}
                      />
                      <FormField
                        control={modalForm.control}
                        name="emergencyRoles"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Emergency Role(s):</FormLabel>
                            <div className="space-y-2">
                              {emergencyRolesData?.response?.map((role) => {
                                // Check if the role is selected in the form field value

                                console.log('FIELDDDDDDDDDDDDDD::::', {
                                  field,
                                  modalForm,
                                })
                                const isRoleSelected =
                                  locationWithUserRoles?.response?.workers?.roles?.some(
                                    (r: any) =>
                                      r.role_id === role.id && r.selected
                                  )
                                console.log({ isRoleSelected })
                                return (
                                  <div
                                    key={role.id}
                                    className="flex items-center space-x-2"
                                  >
                                    {/* <Checkbox
                                      checked={isRoleSelected}
                                      onCheckedChange={(checked) => {
                                        // Update the 'selected' property of the current role
                                        const updatedRoles = (
                                          field.value || []
                                        ).map(
                                          (r) =>
                                            r.id === role.id
                                              ? { ...r, selected: checked } // Set selected to true/false based on the checkbox state
                                              : r // Keep the other roles intact without changing their 'selected' state
                                        )

                                        // If the role is not found in the array, add it as a new object with the selected state
                                        if (
                                          !updatedRoles.some(
                                            (r) => r.id === role.id
                                          )
                                        ) {
                                          updatedRoles.push({
                                            ...role,
                                            selected: checked,
                                          })
                                        }

                                        // Update form with the modified roles
                                        field.onChange(updatedRoles)

                                        // Ensure the modal data is updated correctly after the change
                                        const updatedValues =
                                          modalForm.getValues()
                                        console.log({ updatedValues })

                                        // Update the modal data state with updated roles
                                        setModalData(updatedValues)
                                      }}
                                    /> */}

                                    <Checkbox
                                      checked={
                                        field.value?.find(
                                          (r) => r.id === role.id
                                        )?.selected || false
                                      }
                                      onCheckedChange={(checked) => {
                                        const updatedRoles =
                                          field.value?.map((r) =>
                                            r.id === role.id
                                              ? { ...r, selected: !!checked }
                                              : r
                                          ) || []
                                        field.onChange(updatedRoles)
                                      }}
                                    />

                                    <span>{role.role}</span>
                                  </div>
                                )
                              })}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button type="submit" className="text-black">
                          Add
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setIsOpen(false)}
                          className="hover:text-black"
                        >
                          Cancel
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
              {/* // )} */}
              <div className="w-full">
                <div className="flex items-center justify-between mb-4"></div>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[300px]">WORKER</TableHead>
                        <TableHead>ROLES</TableHead>
                        {/* <TableHead>CONTACT</TableHead> */}
                        <TableHead className="w-[50px]">
                          {emergencyRolesData?.response?.length && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setIsOpen(true)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          )}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {userRoles?.map((worker: any) => (
                        <TableRow key={worker?.email}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div>
                                <div className="font-medium">
                                  {worker?.full_name}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {/* {worker?.user_details_positions} */}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {worker.roles
                              .filter((role: any) => role.selected)
                              .map((role: any) => {
                                const roleData =
                                  emergencyRolesData?.response?.find(
                                    (er) => er.id === role.role_id
                                  )
                                return (
                                  <i
                                    className={`${roleData?.icon} mr-1`}
                                    key={roleData?.id}
                                    title={roleData?.role}
                                  />
                                )
                              })}
                            {/* {modalData?.emergencyRoles?.length ? (
                                <div className="flex gap-2">
                                  {userRoles?.roles
                                    .map(
                                      (role: any) =>
                                        emergencyRolesData?.response?.length &&
                                        emergencyRolesData?.response?.find(
                                          (er) => er.id === role.role_id
                                        ) // Find the matching emergency role
                                    )
                                    .filter(Boolean) // Remove undefined results (in case there's no match)
                                    .map((matchedRole: any) => (
                                      <i
                                        className={`${matchedRole.icon} mr-1`}
                                        key={matchedRole.id}
                                      ></i>
                                    ))}
                                </div>
                              ) : (
                                worker.roles
                                  .map(
                                    (role: any) =>
                                      emergencyRolesData?.response?.length &&
                                      emergencyRolesData?.response?.find(
                                        (er) => er.id === role.role_id
                                      ) // Find the matching emergency role
                                  )
                                  .filter(Boolean) // Remove undefined results (in case there's no match)
                                  .map((matchedRole: any) => (
                                    <i
                                      className={`${matchedRole.icon} mr-1`}
                                      key={matchedRole.id}
                                    ></i>
                                  ))
                              )} */}
                            {/* {worker.roles
                                .map(
                                  (role) =>
                                    emergencyRolesData?.response?.length &&
                                    emergencyRolesData?.response?.find(
                                      (er) => er.id === role.role_id
                                    ) // Find the matching emergency role
                                )
                                .filter(Boolean) // Remove undefined results (in case there's no match)
                                .map((matchedRole) => (
                                  <i
                                    className={`${matchedRole.icon} mr-1`}
                                    key={matchedRole.id}
                                  ></i>
                                ))} */}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditWorker(worker)}
                            >
                              Edit
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          ) : (
            ''
          )}
        </div>

        <div className="p-4 lg:w-[35%]">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="">
              {/* Worker Image Section */}
              <Card className="mb-4 p-4 bg-white">
                <h3 className="font-bold ">Location Details</h3>
                <hr className="mb-3" />
                <div className="flex flex-col gap-2 p-4 border border-gray-300 rounded-md capitalize">
                  <div className="font-semibold">Location Image</div>
                  <Separator className="mb-3" />
                  <ImageInput
                    key={1}
                    register={form.register('locationImage')}
                    placeholder={'Location Image'}
                    accept={'.jpeg,.jpg,.png,.svg'}
                    reset={form.reset}
                    getValues={form.getValues}
                    setValue={form.setValue}
                    onChange={singleImageHandler}
                    onRemove={setOptimizeImageFile}
                    required={false}
                  />
                </div>

                <SearchableSelect
                  positionsRefetch={() => ({})}
                  name="division"
                  options={divisionOptions || []}
                  label="Division"
                  required={false}
                  defaultValue={{ label: '', ref: '' }}
                />
                <Card className="p-2 mt-3">
                  <div className="font-semibold ">Address</div>
                  <hr className="mb-3" />
                  <div className="">
                    <FormField
                      control={form.control}
                      name="streetAddress"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Street Address</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter street address"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="suite"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Suite #</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter suite number"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter city" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="provinceState"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Province / State</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter province or state"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {/* Country & Postal Code */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter country" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="postalZipCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Postal / Zip Code</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter postal or zip code"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Card>
              </Card>
              <Card className="p-4 bg-white">
                {/* Contact Section */}
                <div className="font-semibold ">Contact Information</div>

                <div className="">
                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <PhoneInput
                            inputClassName="w-full "
                            forceDialCode={true}
                            placeholder="Office Phone #"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="faxNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fax Number</FormLabel>
                        <FormControl>
                          <PhoneInput
                            inputClassName="w-full "
                            forceDialCode={true}
                            placeholder="Office Phone #"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="emergencyNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Emergency Number</FormLabel>
                      <FormControl>
                        {/* <Input placeholder="Enter emergency number" {...field} /> */}
                        <PhoneInput
                          inputClassName="w-full "
                          forceDialCode={true}
                          placeholder="Office Phone #"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Card>
              <div className="flex flex-col bg-white rounded-lg shadow-sm p-4 justify-between mt-4 items-start">
                <h3 className="font-semibold ">Emergency Response Plan</h3>
                <Separator className="mb-4" />
                <Card className=" flex justify-center">
                  {!form.watch('documents') && (
                    <Button
                      ref={documentButtonRef}
                      type="button"
                      onClick={() => documentButtonRef?.current?.click()}
                      className=" right-0 mr-2 text-black "
                    >
                      Upload Document
                    </Button>
                  )}
                  <FileInputWithDisplay
                    key={1}
                    register={form.register('documents')}
                    placeholder={'Upload Documents'}
                    reset={form.reset}
                    accept={'.doc,.docx,.pdf'}
                    getValues={form.getValues}
                    setValue={form.setValue}
                    onChange={documentHandler}
                    onRemove={setOptimizeDocumentFile}
                    required={false}
                    simpleDisplay={true}
                    dotBorder={true}
                    // Simplified display for this component
                  >
                    <label
                      htmlFor="dropzone-file"
                      className="cursor-pointer"
                      ref={documentButtonRef}
                    >
                      <div
                        className="flex justify-center my-2 capitalize font-bold  text-gray-500 hidden"
                        onClick={(e) => {
                          e.preventDefault()
                          documentButtonRef?.current?.click()
                        }}
                      >
                        EMERGENCY RESPONSE PLAN
                      </div>
                    </label>
                  </FileInputWithDisplay>
                </Card>
              </div>
              {/* <Button type="submit" className="mt-4">
                  Submit
                </Button> */}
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
  )
}
