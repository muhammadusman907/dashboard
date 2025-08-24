import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '../../store'
import { IIncidentAndHazardRequest, IIncidentAndHazardResponse } from './types'
const { VITE_API_URL } = import.meta.env

export const IncidentAndHazard = createApi({
  reducerPath: 'api/incident-and-hazard',
  baseQuery: fetchBaseQuery({
    baseUrl: VITE_API_URL + '/incident-and-hazard',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).login.value.access_token
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['IncidentAndHazard'],
  endpoints(builder) {
    return {
      createIncidentAndHazard: builder.mutation<
        IIncidentAndHazardResponse,
        IIncidentAndHazardRequest
      >({
        query: (payload) => ({
          url: '/',
          method: 'POST',
          body: payload,
        }),
      }),
    }
  },
})

export const { useCreateIncidentAndHazardMutation } = IncidentAndHazard
