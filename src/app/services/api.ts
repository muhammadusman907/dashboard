import { createApi } from '@reduxjs/toolkit/query/react'
// import { RootState } from '../store'
import {
  LoginInput,
  AddUserModulesResponse,
  UserModulesResponse,
  ProfileRequest,
  ProfileResponse,
  UserRequest,
  UserResponse,
  LoginStateResponse,
  IUserListRequest,
  IUserListResponse,
  IGetUserCoursesAssignedResponse,
  IGetUserCoursesAssignedRequest,
  ISendWelcomeEmailRequest,
  ISendWelcomeEmailResponse,
  IModifyWeeklyReminderRequest,
  IModifyWeeklyReminderResponse,
  IModifyMakeAdminRequest,
  IModifyMakeAdminResponse,
  HazwoperLoginRequest,
  HazwoperLoginResponse,
  ICreateWorkerRequest,
  ICreateWorkerResponse,
  IEmergencyRolesResponse,
  IFindWorkerResponse,
  IFindWorkerRequest,
  IUpdateWorkerRequest,
  IUpdateWorkerResponse,
  IFindAllWorkersResponse,
  IFindAllWorkersRequest,
  IDeleteWorkerResponse,
  IDeleteWorkerRequest,
  IUserEhsModuleRequest,
  IFindUniqueUsername,
  IFindUniqueUsernameResponse,
} from '../types'
import { createBaseQueryWithReauth } from '../base-query-reauth'
// const { VITE_API_URL } = import.meta.env

export const Api = createApi({
  reducerPath: 'api',
  baseQuery: createBaseQueryWithReauth(),
  tagTypes: ['User'],
  endpoints(builder) {
    return {
      setLogin: builder.mutation<LoginStateResponse, LoginInput>({
        query: (login) => ({
          url: 'users/login',
          method: 'POST',
          body: login,
        }),
      }),

      hazLogin: builder.mutation<HazwoperLoginResponse, HazwoperLoginRequest>({
        query: (login) => ({
          url: 'users/haz-login',
          method: 'POST',
          body: login,
        }),
      }),

      setLogout: builder.mutation<any, any>({
        query: (logout) => ({
          url: 'users/logout',
          method: 'POST',
          body: logout,
        }),
        async onQueryStarted(arg, { queryFulfilled }) {
          try {
            await queryFulfilled
            console.log(arg)
            localStorage.removeItem('lms_login')
          } catch (err) {
            console.error('Logout failed:', err)
          }
        },
      }),

      userList: builder.query<IUserListResponse, IUserListRequest>({
        query: (queryParams) =>
          `users?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      userModulesNotification: builder.query<any, number>({
        query: (user_id: number) =>
          `users/modules/notification?user_id=${user_id}`,
      }),

      getUserCoursesAssigned: builder.query<
        IGetUserCoursesAssignedResponse,
        IGetUserCoursesAssignedRequest
      >({
        query: (queryParams: IGetUserCoursesAssignedRequest) =>
          `users/get-user-assigned-courses?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      sendWelcomeEmail: builder.mutation<
        ISendWelcomeEmailResponse,
        ISendWelcomeEmailRequest
      >({
        query: (payload: ISendWelcomeEmailRequest) => ({
          url: `users/send-welcome-email`,
          method: 'POST',
          body: payload,
        }),
      }),

      sendForgotPasswordEmail: builder.mutation<
        ISendWelcomeEmailResponse,
        ISendWelcomeEmailRequest
      >({
        query: (payload: ISendWelcomeEmailRequest) => ({
          url: `users/send-forgot-password-email`,
          method: 'POST',
          body: payload,
        }),
      }),

      modifyWeeklyReminder: builder.mutation<
        IModifyWeeklyReminderResponse,
        IModifyWeeklyReminderRequest
      >({
        query: (payload: IModifyWeeklyReminderRequest) => ({
          url: `users/modify-weekly-reminder`,
          method: 'PATCH',
          body: payload,
        }),
      }),

      modifyMakeAdmin: builder.mutation<
        IModifyMakeAdminResponse,
        IModifyMakeAdminRequest
      >({
        query: (payload: IModifyMakeAdminRequest) => ({
          url: `users/modify-make-admin`,
          method: 'PATCH',
          body: payload,
        }),
      }),

      getUser: builder.query<UserResponse, number>({
        query: (id) => ({
          url: `users/${id}`,
        }),
      }),

      getWorkerProfile: builder.query<UserResponse, number>({
        query: (id) => ({
          url: `users/worker-profile/${id}`,
        }),
      }),

      updateProfile: builder.mutation<ProfileResponse, ProfileRequest>({
        query: (payload) => ({
          url: `users/profile`,
          method: 'PATCH',
          body: payload,
        }),
      }),

      updateWorkerProfile: builder.mutation<ProfileResponse, ProfileRequest>({
        query: (payload) => ({
          url: `users/worker-profile`,
          method: 'PATCH',
          body: payload,
        }),
      }),
      markTourAsSeen: builder.mutation<void, number>({
        query: (userId) => ({
          url: `/users/${userId}/mark-tour-seen`,
          method: 'PATCH',
        }),
        invalidatesTags: ['User'],
      }),
      addUser: builder.mutation<UserResponse, UserRequest>({
        query: (user) => ({
          url: `users`,
          method: 'POST',
          body: user,
        }),
      }),
      editUser: builder.mutation<
        UserResponse,
        { user: UserRequest; id: number }
      >({
        query: (args) => ({
          url: `users/${args.id}`,
          method: 'PUT',
          body: args.user,
        }),
      }),
      userModules: builder.query<UserModulesResponse, any>({
        query: (queryParams) =>
          `users/modules?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      addUserModule: builder.mutation<
        AddUserModulesResponse,
        IUserEhsModuleRequest
      >({
        query: (user) => ({
          url: `users/modules`,
          method: 'POST',
          body: user,
        }),
      }),

      // --- Worker ---

      createWorker: builder.mutation<
        ICreateWorkerResponse,
        ICreateWorkerRequest
      >({
        query: (payload) => ({
          url: `users/worker/create`,
          method: 'POST',
          body: payload,
        }),
      }),
      createBulkWorkers: builder.mutation<
        ICreateWorkerResponse[],
        ICreateWorkerRequest[]
      >({
        query: (payload) => ({
          url: 'users/worker/create-bulk', // Bulk create endpoint
          method: 'POST',
          body: payload, // Payload will be an array of workers
        }),
      }),
      updateWorker: builder.mutation<
        IUpdateWorkerResponse,
        IUpdateWorkerRequest
      >({
        query: (payload) => ({
          url: `users/worker/update`,
          method: 'PATCH',
          body: payload,
        }),
      }),

      deleteWorker: builder.mutation<
        IDeleteWorkerResponse,
        IDeleteWorkerRequest
      >({
        query: (payload) => ({
          url: `users/worker/delete`,
          method: 'DELETE',
          body: payload,
        }),
      }),

      findWorker: builder.query<IFindWorkerResponse, IFindWorkerRequest>({
        query: (queryParams) =>
          `users/worker/find?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      userLoginActivity: builder.query({
        query: (queryParams) =>
          `users/worker/login-activity-report/${queryParams}`,
      }),

      findAllWorkers: builder.query<
        IFindAllWorkersResponse,
        IFindAllWorkersRequest
      >({
        query: (queryParams) =>
          `users/worker/find-all?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      createUniqueUserName: builder.query<
        IFindUniqueUsernameResponse,
        IFindUniqueUsername
      >({
        query: (queryParams) =>
          `users/worker/create-user-name?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      getEmergencyRoles: builder.query<IEmergencyRolesResponse, any>({
        query: () => `users/worker/emergency_roles`,
      }),

      updatePassword: builder.mutation<
        { message: string }, // Expected success response
        { id: number; old_password: string; new_password: string } // Request body
      >({
        query: ({ id, ...passwordData }) => ({
          url: `/users/${id}/password`,
          method: 'PUT',
          body: passwordData,
        }),
      }),
    }
  },
})

export const {
  useSetLoginMutation,
  useHazLoginMutation,
  useSetLogoutMutation,
  useUserListQuery,
  useGetUserQuery,
  useUserModulesNotificationQuery,
  useGetUserCoursesAssignedQuery,
  useSendWelcomeEmailMutation,
  useSendForgotPasswordEmailMutation,
  useModifyWeeklyReminderMutation,
  useModifyMakeAdminMutation,
  useUserModulesQuery,
  useLazyUserModulesQuery,
  useAddUserMutation,
  useAddUserModuleMutation,
  useEditUserMutation,
  useUpdateProfileMutation,
  useMarkTourAsSeenMutation,
  useUpdateWorkerProfileMutation,
  useCreateWorkerMutation,
  useCreateBulkWorkersMutation,
  useGetEmergencyRolesQuery,
  useLazyFindWorkerQuery,
  useUpdateWorkerMutation,
  useUserLoginActivityQuery,
  useFindAllWorkersQuery,
  useLazyFindAllWorkersQuery,
  useDeleteWorkerMutation,
  useGetWorkerProfileQuery,
  useCreateUniqueUserNameQuery,
  useUpdatePasswordMutation,
} = Api
