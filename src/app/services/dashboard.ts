import { createApi } from '@reduxjs/toolkit/query/react'
// import { RootState } from '../store'
// import { OrderSwapUserRequest } from '../types'
import { createBaseQueryWithReauth } from '../base-query-reauth'
import {
  // IAnnouncementsResponse,
  ICertificateComplianceResponse,
  ILatestActivitiesResponse,
  IRenewCertificate,
  IReviewCertificate,
  ITeamTasksResponse,
} from '../types'
// const { VITE_API_URL } = import.meta.env

export const Dashboard = createApi({
  reducerPath: 'api/dashboard',
  baseQuery: createBaseQueryWithReauth('dashboard'),
  tagTypes: ['Dashboard'],
  endpoints(builder) {
    return {
      // Endpoint for Renew Certificate
      dashboardRenewCertificate: builder.query<IRenewCertificate, any>({
        query: (queryParams: any) =>
          `/renew-certificate?${queryParams ? queryParams : ''}`,
      }),

      // Endpoint for Review Certificate
      dashboardReviewCertificate: builder.query<
        IReviewCertificate,
        string | number
      >({
        query: (user_id) => `/review-certificate?user_id=${user_id}`,
      }),
      // { user_id: string | number, role ?: string }
      dashboardTeamTasks: builder.query<ITeamTasksResponse, any>({
        query: (queryParams: any) =>
          `/team-tasks?${queryParams ? queryParams : ''}`,
      }),
      dashboardCertificateCompliance: builder.query<
        ICertificateComplianceResponse,
        any
      >({
        query: (queryParams: any) =>
          `/certificate-compliance?${queryParams ? queryParams : ''}`,
      }),
      dashboardLatestActivities: builder.query<
        ILatestActivitiesResponse,
        string | number
      >({
        query: (user_id) => `/latest_activities?user_id=${user_id}`,
      }),
      dashboardAnnouncements: builder.query<any, string | number>({
        query: (user_id) => `/announcements?user_id=${user_id}`,
      }),
      dashboardMyTrainingCounts: builder.query({
        query: (queryParams: any) =>
          `/my-training?${new URLSearchParams(queryParams as any).toString()}`,
      }),
    }
  },
})

export const {
  useDashboardRenewCertificateQuery,
  useDashboardReviewCertificateQuery,
  useDashboardTeamTasksQuery,
  useDashboardCertificateComplianceQuery,
  useDashboardLatestActivitiesQuery,
  useDashboardAnnouncementsQuery,
  useDashboardMyTrainingCountsQuery,
} = Dashboard
