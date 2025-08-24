import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import {
  ICreateSelfSignupRequest,
  ICreateSelfSignupResponse,
  IGetEnableLocationRequest,
  IGetPublicLocationResponse,
  IGetPublicPositionResponse,
} from '../types'

export const PublicApi = createApi({
  reducerPath: 'api/',
  baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_URL }),
  endpoints: (builder) => ({
    getAllPublicPositions: builder.query<
      IGetPublicPositionResponse,
      Record<string, any>
    >({
      query: (filters) => {
        const queryString = new URLSearchParams(filters).toString()
        return {
          url: `public-apis/positions?${queryString}`,
          method: 'GET',
        }
      },
    }),
    getAllPublicLocations: builder.query<
      IGetPublicLocationResponse,
      Record<string, any>
    >({
      query: (filters) => {
        const queryParams = new URLSearchParams(filters).toString()
        return {
          url: `public-apis/locations${queryParams ? `?${queryParams}` : ''}`,
          method: 'GET',
        }
      },
    }),
    getPublicEnableLocationselfSignups: builder.query<
      { admin_id: number; company_id: number; id: number; location: boolean }[],
      IGetEnableLocationRequest
    >({
      query: (queryParams: IGetEnableLocationRequest) =>
        `public-apis/find-enable-location?${queryParams ? new URLSearchParams(queryParams as any).toString() : ''}`,
    }),

    createPublicSelfSignupRequest: builder.mutation<
      ICreateSelfSignupResponse,
      ICreateSelfSignupRequest
    >({
      query: (payload) => ({
        url: 'public-apis/self-signup',
        method: 'POST',
        body: payload,
      }),
    }),
  }),
})

export const {
  useGetAllPublicPositionsQuery,
  useGetAllPublicLocationsQuery,
  useGetPublicEnableLocationselfSignupsQuery,
  useCreatePublicSelfSignupRequestMutation,
} = PublicApi
