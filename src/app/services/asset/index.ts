import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '../../store'
import {
  IAddAssetRequest,
  IAddAssetResponse,
  IAddAssetCategoryRequest,
  IAddAssetCategoryResponse,
  IGetAssetsResponse,
  IGetAssetCategoriesResponse,
} from './types'
const { VITE_API_URL } = import.meta.env

export const Asset = createApi({
  reducerPath: 'api/asset',
  baseQuery: fetchBaseQuery({
    baseUrl: VITE_API_URL + '/asset',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).login.value.access_token
      if (token) headers.set('Authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['Asset'],
  endpoints(builder) {
    return {
      createAsset: builder.mutation<IAddAssetResponse, IAddAssetRequest>({
        query: (payload) => ({
          url: '/',
          method: 'POST',
          body: payload,
        }),
      }),

      createAssetCategory: builder.mutation<
        IAddAssetCategoryResponse,
        IAddAssetCategoryRequest
      >({
        query: (payload) => ({
          url: '/category',
          method: 'POST',
          body: payload,
        }),
      }),

      getAssets: builder.query<IGetAssetsResponse, void>({
        query: () => '/',
      }),

      getAssetCategories: builder.query<IGetAssetCategoriesResponse, void>({
        query: () => '/categories',
      }),
    }
  },
})

export const {
  useGetAssetsQuery,
  useCreateAssetMutation,
  useCreateAssetCategoryMutation,
  useGetAssetCategoriesQuery,
} = Asset
