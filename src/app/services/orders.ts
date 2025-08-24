import { createApi } from '@reduxjs/toolkit/query/react'
// import { RootState } from '../store'
import { OrderSwapUserRequest } from '../types'
import { createBaseQueryWithReauth } from '../base-query-reauth'
// const { VITE_API_URL } = import.meta.env

export const Orders = createApi({
  reducerPath: 'api/orders',
  baseQuery: createBaseQueryWithReauth('orders'),
  tagTypes: ['Orders'],
  endpoints(builder) {
    return {
      orders: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/find-all?${queryParams ? queryParams : ''}`,
      }),
      orderView: builder.query<any[], any>({
        query: (queryParams: any) => `/${queryParams ? queryParams : ''}`,
      }),
      orderSwapUser: builder.mutation<any, OrderSwapUserRequest>({
        query: (payload) => ({
          url: '/swapuser',
          method: 'POST',
          body: payload,
        }),
      }),
      orderAddUser: builder.mutation<any, any>({
        query: (payload) => ({
          url: '/adduser',
          method: 'POST',
          body: payload,
        }),
      }),
      modifyOrderStatus: builder.mutation<string, number>({
        query: (payload: number) => ({
          url: `/update-order-status/${payload}`,
          method: 'PATCH',
        }),
      }),
    }
  },
})

export const {
  useOrdersQuery,
  useOrderViewQuery,
  useOrderSwapUserMutation,
  useOrderAddUserMutation,
  useModifyOrderStatusMutation,
} = Orders
