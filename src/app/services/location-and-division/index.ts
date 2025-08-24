import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '../../store'
import {
  IDivisionRequest,
  IGetDivisionResponse,
  IGetDivisionsResponse,
  IGetDivisionUpdateResponse,
  IGetLocationApiResponse,
  IGetLocationsResponse,
  ILocationRequest,
} from './type'

const { VITE_API_URL } = import.meta.env

export const LocationAndDivision = createApi({
  reducerPath: 'api/location-and-division',
  baseQuery: fetchBaseQuery({
    baseUrl: VITE_API_URL + 'location-and-division',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).login.value.access_token
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['LocationAndDivision'],
  endpoints(builder) {
    return {
      createLocation: builder.mutation<IGetLocationsResponse, ILocationRequest>(
        {
          query: (payload) => ({
            url: '/location',
            method: 'POST',
            body: payload,
          }),
        }
      ),
      updateLocation: builder.mutation<
        IGetLocationsResponse,
        { id: string | ''; payload: ILocationRequest }
      >({
        query: ({ id, payload }) => {
          console.log('ID:', id)
          console.log('Payload:', payload)
          return {
            url: `/location/${id}`,
            method: 'PUT',
            body: payload,
          }
        },
      }),
      getLocations: builder.query<IGetLocationApiResponse, Record<string, any>>(
        {
          query: (filters) => {
            const queryString = new URLSearchParams(filters).toString()
            return {
              url: `/location?${queryString}`,
              method: 'GET',
            }
          },
          providesTags: ['LocationAndDivision'],
        }
      ),
      getLocation: builder.query<IGetLocationApiResponse, Record<string, any>>({
        query: (id) => {
          console.log(id?.id)
          return {
            url: `/location${id?.id}`,
            method: 'GET',
          }
        },
        providesTags: ['LocationAndDivision'],
      }),

      getLocationWithUserRoles: builder.query<any, Record<string, any>>({
        query: (id) => {
          console.log(id?.id)
          return {
            url: `/location/${id?.id}`,
            method: 'GET',
          }
        },
        providesTags: ['LocationAndDivision'],
      }),

      createDivision: builder.mutation<IGetDivisionsResponse, IDivisionRequest>(
        {
          query: (payload) => ({
            url: '/division',
            method: 'POST',
            body: payload,
          }),
        }
      ),
      getDivisions: builder.query<IGetDivisionsResponse, Record<string, any>>({
        query: (filters) => {
          const queryString = new URLSearchParams(filters).toString()
          return {
            url: `/division?${queryString}`,
            method: 'GET',
          }
        },
        providesTags: ['LocationAndDivision'],
      }),

      getDivision: builder.query<IGetDivisionResponse, number>({
        query: (id?: number) => ({
          url: `/division${id}`,
          method: 'GET',
        }),
        providesTags: ['LocationAndDivision'],
      }),
      updateDivision: builder.mutation<
        IGetDivisionResponse,
        { id: number; payload: IGetDivisionUpdateResponse }
      >({
        query: ({ id, payload }) => {
          if (!id) throw new Error('Division ID is required')
          return {
            url: `/division${id}`,
            method: 'PUT',
            body: payload,
          }
        },
      }),

      // getAllLocations: builder.query<any, any>({
      //   query: () => ({
      //     url: '/locations',
      //     method: 'GET',
      //   }),

      //   providesTags: ['LocationAndDivision'],
      // }),

      getAllLocations: builder.query<any, Record<string, any>>({
        query: (filters) => {
          const queryParams = new URLSearchParams(filters).toString()
          return {
            url: `/locations${queryParams ? `?${queryParams}` : ''}`,
            method: 'GET',
          }
        },
        providesTags: ['LocationAndDivision'],
      }),
    }
  },
})

export const {
  useCreateLocationMutation,
  useGetLocationsQuery,
  useGetDivisionsQuery,
  useGetDivisionQuery,
  useGetLocationQuery,
  useGetLocationWithUserRolesQuery,
  useUpdateDivisionMutation,
  useUpdateLocationMutation,
  useCreateDivisionMutation,
  useGetAllLocationsQuery,
} = LocationAndDivision
