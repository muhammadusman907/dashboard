import { fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query'
import { removeToken } from './auth.helper'
import { RootState } from './store'
const { VITE_API_URL } = import.meta.env

export const createBaseQueryWithReauth = (endpoint?: string) => {
  if (!endpoint) {
    endpoint = ''
  }
  const baseQuery = fetchBaseQuery({
    baseUrl: `${VITE_API_URL}${endpoint}`,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).login.value.access_token
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
      return headers
    },
  })
  const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
  > = async (args, api, extraOptions) => {
    console.log(
      'Full URL being requested:',
      `${VITE_API_URL}${endpoint}${typeof args === 'string' ? args : args.url}`
    )

    const result = await baseQuery(args, api, extraOptions)

    if (result.error) {
      // Check if the error is a FetchBaseQueryError
      const fetchError = result.error as FetchBaseQueryError
      if ('status' in fetchError && fetchError.status === 401) {
        const currentPath = window.location.pathname
        if (!currentPath.includes('/anonymous/')) {
          // Only redirect if not in anonymous flow
          removeToken()
          window.location.href = '/login'
        }
        // removeToken()
        // window.location.href = '/login'
      }
    } else if (result.data) {
      // Check the statusCode in the response
      const data = result.data as { statusCode?: number }
      if (data.statusCode === 401) {
        console.log('401 error detected in response body')
        const currentPath = window.location.pathname
        if (!currentPath.includes('/anonymous/')) {
          // Only redirect if not in anonymous flow
          removeToken()
          window.location.href = '/login'
        }
        // removeToken()
        // window.location.href = '/login'
      }
    }
    return result
  }
  return baseQueryWithReauth
}
