import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '../../store'
import {
  IGetPositionsResponse,
  IGetPositionApiResponse,
  IGetPositionsApiResponse,
  IPositionRequest,
} from './type'

const { VITE_API_URL } = import.meta.env

export const PositionAndRole = createApi({
  reducerPath: 'api/position-and-role',
  baseQuery: fetchBaseQuery({
    baseUrl: VITE_API_URL + 'position-and-role',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).login.value.access_token
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['PositionAndRole'],
  endpoints(builder) {
    return {
      createPosition: builder.mutation<IGetPositionsResponse, IPositionRequest>(
        {
          query: (payload) => ({
            url: '/position',
            method: 'POST',
            body: payload,
          }),
        }
      ),
      updatePosition: builder.mutation<
        IGetPositionsResponse,
        { id: string | ''; payload: IPositionRequest }
      >({
        query: ({ id, payload }) => {
          console.log('ID:', id)
          console.log('Payload:', payload)
          return {
            url: `/position/${id}`,
            method: 'PUT',
            body: payload,
          }
        },
      }),
      getPositions: builder.query<
        IGetPositionsApiResponse,
        Record<string, any>
      >({
        query: (filters) => {
          const queryString = new URLSearchParams(filters).toString()
          return {
            url: `/position?${queryString}`,
            method: 'GET',
          }
        },
        providesTags: ['PositionAndRole'],
      }),
      getPosition: builder.query<IGetPositionApiResponse, { id: string }>({
        query: ({ id }) => ({
          url: `/position${id}`,
          method: 'GET',
        }),
        providesTags: ['PositionAndRole'],
      }),
      getAllPositions: builder.query<any, Record<string, any>>({
        query: (filters) => {
          const queryString = new URLSearchParams(filters).toString()
          return {
            url: `/positions?${queryString}`,
            method: 'GET',
          }
        },
        providesTags: ['PositionAndRole'],
      }),
    }
  },
})

export const {
  useCreatePositionMutation,
  useGetPositionsQuery,
  useGetPositionQuery,
  useUpdatePositionMutation,
  useGetAllPositionsQuery,
} = PositionAndRole
