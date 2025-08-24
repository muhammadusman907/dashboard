import { useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { toast } from '../../../../ui/use-toast'
import {
  useCreatePublicSelfSignupRequestMutation,
  useGetAllPublicLocationsQuery,
  useGetAllPublicPositionsQuery,
  useGetPublicEnableLocationselfSignupsQuery,
} from '../../../../../app/services/public-api'

type FormValues = {
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string
  position?: string
  location?: string
}
export default function WorkerSignupForm() {
  const params = useParams<{ id: string }>()

  const { currentData: existingLocationDetails }: any =
    useGetPublicEnableLocationselfSignupsQuery(
      {
        admin_id: params?.id ? +params?.id : null,
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )

  console.log({ existingLocationDetails })

  const [createSelfSignupRequest, { isLoading }] =
    useCreatePublicSelfSignupRequestMutation()

  const { currentData: locations } = useGetAllPublicLocationsQuery({
    created_by: params?.id?.toString(),
  })

  const { currentData: role } = useGetAllPublicPositionsQuery({
    created_by: params?.id,
  })

  console.log({ role })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>()

  const onSubmit = async (data: FormValues) => {
    const createdById = params?.id ? +params.id : null

    if (!createdById) {
      alert("Error: Missing 'created_by' ID. Unable to submit the form.")
      return
    }

    try {
      // Transform data to match backend DTO
      const payload = {
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        phone: data.phoneNumber,
        position: data.position,
        location: data.location,
        status: 'PENDING', // Default status for new signups
        last_logged_in: 'Never Logged In', // Default last logged in
        created_on: new Date(),
        updated_on: new Date(),
        created_by: createdById, // Convert id to a number
      }

      const response = await createSelfSignupRequest(payload).unwrap()
      console.log('API Response:', response)

      // Success feedback (optional: redirect, toast, etc.)
      toast({
        variant: 'success',
        title: 'Signup Request Sent',
      })
      // alert('Signup Request successfully Sent!')
    } catch (error: any) {
      console.error('Signup failed:', error)
      const err = error?.data?.response?.message
      return toast({
        variant: 'destructive',
        title: 'Failed to create signup request. Please try again.',
        description: err,
      })
      // alert('Failed to create signup request. Please try again.')
    }
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-200">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        {/* Logo and Title */}
        <div className="text-center mb-6">
          <img
            src="/logo.svg"
            alt="Hazwoper Osha (EHS) Logo"
            className="w-16 mx-auto mb-4"
          />
          <h1 className="text-2xl font-semibold">New Worker Signup</h1>
        </div>
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            {/* First Name */}
            <div>
              <label className="block text-gray-700 font-semibold">
                First Name *
              </label>
              <input
                type="text"
                placeholder="First Name"
                className="w-full p-3 border rounded-lg mt-1 focus:outline-none focus:border-yellow-400"
                {...register('firstName', {
                  required: 'First name is required',
                })}
              />
              {errors.firstName && (
                <p className="text-red-500 text-sm">
                  {errors.firstName.message}
                </p>
              )}
            </div>
            {/* Last Name */}
            <div>
              <label className="block text-gray-700 font-semibold">
                Last Name *
              </label>
              <input
                type="text"
                placeholder="Last Name"
                className="w-full p-3 border rounded-lg mt-1 focus:outline-none focus:border-yellow-400"
                {...register('lastName', { required: 'Last name is required' })}
              />
              {errors.lastName && (
                <p className="text-red-500 text-sm">
                  {errors.lastName.message}
                </p>
              )}
            </div>
            {/* Email */}
            <div>
              <label className="block text-gray-700 font-semibold">
                Email *
              </label>
              <input
                type="email"
                placeholder="Email"
                className="w-full p-3 border rounded-lg mt-1 focus:outline-none focus:border-yellow-400"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/,
                    message: 'Please enter a valid email',
                  },
                })}
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email.message}</p>
              )}
            </div>
            {/* Phone Number */}
            <div>
              <label className="block text-gray-700 font-semibold">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="Phone Number"
                className="w-full p-3 border rounded-lg mt-1 focus:outline-none focus:border-yellow-400"
                {...register('phoneNumber')}
              />
              {/* {errors.phoneNumber && (
                <p className="text-red-500 text-sm">
                  {errors.phoneNumber.message}
                </p>
              )} */}
            </div>
            {/* Position */}
            <div>
              <label className="block text-gray-700 font-semibold">
                Position
              </label>
              <select
                className="w-full p-3 border rounded-lg mt-1 focus:outline-none focus:border-yellow-400"
                {...register('position')}
              >
                <option value="">Select Position</option>
                {role?.response?.map((rol: { id: number; name: string }) => (
                  <option key={rol.id} value={rol.id}>
                    {rol.name}
                  </option>
                ))}
              </select>
              {/* {errors.position && (
                <p className="text-red-500 text-sm">
                  {errors.position.message}
                </p>
              )} */}
            </div>
            {/* Location */}
            {existingLocationDetails?.response[0]?.location && (
              <div>
                <label className="block text-gray-700 font-semibold">
                  Location
                </label>
                <select
                  className="w-full p-3 border rounded-lg mt-1 focus:outline-none focus:border-yellow-300"
                  {...register('location')}
                >
                  <option value="">Select Position</option>
                  {locations?.response?.data?.map(
                    (location: { id: number; name: string }) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    )
                  )}
                </select>
                {/* {errors.location && (
                <p className="text-red-500 text-sm">
                  {errors.location.message}
                </p>
              )} */}
              </div>
            )}
          </div>
          {/* Submit Button */}
          <div className="mt-6">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-yellow-300 text-black p-3 rounded-lg font-semibold hover:bg-yellow-400 transition duration-300"
            >
              {isLoading ? 'Submitting...' : 'Submit'}
            </button>
          </div>
          {/* Footer Links */}
          {/* <div className="flex justify-between mt-4 text-sm">
            <a href="#" className="text-yellow-400 hover:underline">
              Trouble Logging In?
            </a>
            <a href="#" className="text-yellow-400 hover:underline">
              Already have an account? Login
            </a>
          </div> */}
        </form>
      </div>
    </div>
  )
}
