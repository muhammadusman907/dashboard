import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQueryWithReauth } from '../base-query-reauth'
import {
  ICreateSelfSignupRequest,
  IEnableLocationSelfSignupRequest,
  IEnableLocationSelfSignupResponse,
  IGetEnableLocationRequest,
  IGetSelfSignupsRequest,
  IGetSelfSignupsResponse,
  IModifyEnableLocation,
  IUpdateSelfSignupRequest,
} from '../types'
// import { ISignupRequests } from '../../components/admin/workers/components/signups/types'

export const SelfSignups = createApi({
  reducerPath: 'api/self-signups',
  baseQuery: createBaseQueryWithReauth('self-signups'),
  tagTypes: ['SelfSignups'],
  endpoints(builder) {
    console.log({ builder })
    return {
      // Getting selfsignup requests
      selfSignups: builder.query<
        IGetSelfSignupsResponse,
        IGetSelfSignupsRequest
      >({
        query: (queryParams: IGetSelfSignupsRequest) =>
          `?${queryParams ? new URLSearchParams(queryParams as any).toString() : ''}`,
      }),

      getEnableLocationselfSignups: builder.query<
        any[],
        IGetEnableLocationRequest
      >({
        query: (queryParams: IGetEnableLocationRequest) =>
          `/find-enable-location?${queryParams ? new URLSearchParams(queryParams as any).toString() : ''}`,
      }),

      enableLocationSignups: builder.mutation<
        IEnableLocationSelfSignupResponse,
        IEnableLocationSelfSignupRequest
      >({
        query: (payload) => ({
          url: '/enable-location',
          method: 'POST',
          body: payload,
        }),
      }),

      modifyLocationSignups: builder.mutation<any, IModifyEnableLocation>({
        query: (payload) => ({
          url: '/modify-enable-location',
          method: 'PATCH',
          body: payload,
        }),
      }),

      createSelfSignupRequest: builder.mutation<any, ICreateSelfSignupRequest>({
        query: (payload) => ({
          url: '',
          method: 'POST',
          body: payload,
        }),
      }),
      updateSelfSignupRequestStatus: builder.mutation<
        any,
        IUpdateSelfSignupRequest
      >({
        query: ({ id, ...payload }) => ({
          url: `/${id}`,
          method: 'PATCH',
          body: payload,
        }),
      }),
    }
  },
})

export const {
  useSelfSignupsQuery,
  useEnableLocationSignupsMutation,
  useGetEnableLocationselfSignupsQuery,
  useModifyLocationSignupsMutation,
  useCreateSelfSignupRequestMutation,
  useUpdateSelfSignupRequestStatusMutation,
} = SelfSignups
