import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQueryWithReauth } from '../base-query-reauth'
export const StripeCheckout = createApi({
  reducerPath: 'api/stripe',
  baseQuery: createBaseQueryWithReauth('stripe'),
  tagTypes: ['StripeCheckout'],
  endpoints(builder) {
    console.log({ builder })
    return {
      // Getting selfsignup requests
      //   selfSignups: builder.query<
      //     IGetSelfSignupsResponse,
      //     IGetSelfSignupsRequest
      //   >({
      //     query: (queryParams: IGetSelfSignupsRequest) =>
      //       `?${queryParams ? new URLSearchParams(queryParams as any).toString() : ''}`,
      //   }),

      getUserDetails: builder.query<any, any>({
        query: (queryParams: number) =>
          `/find-user-details?${queryParams ? new URLSearchParams(queryParams as any).toString() : ''}`,
      }),

      createPaymentIntent: builder.mutation<any, any>({
        query: (payload) => ({
          url: '/create-payment-intent',
          method: 'POST',
          body: payload,
        }),
      }),

      // modifyLocationSignups: builder.mutation<any, IModifyEnableLocation>({
      //     query: (payload) => ({
      //         url: '/modify-enable-location',
      //         method: 'PATCH',
      //         body: payload,
      //     }),
      // }),

      // createSelfSignupRequest: builder.mutation<any, ICreateSelfSignupRequest>({
      //     query: (payload) => ({
      //         url: '',
      //         method: 'POST',
      //         body: payload,
      //     }),
      // }),
      // updateSelfSignupRequestStatus: builder.mutation<
      //     any,
      //     IUpdateSelfSignupRequest
      // >({
      //     query: ({ id, ...payload }) => ({
      //         url: `/${id}`,
      //         method: 'PATCH',
      //         body: payload,
      //     }),
      // }),
    }
  },
})

export const { useGetUserDetailsQuery, useCreatePaymentIntentMutation } =
  StripeCheckout
