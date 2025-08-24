import { createApi } from '@reduxjs/toolkit/query/react'
// import { RootState } from '../store'
import {
  IReportListRequest,
  ICourseProgressResponse,
  IUserProgressResponse,
  IGetAllUserReportsRequest,
  IGetAllUserReportsResponse,
} from '../types'
import { createBaseQueryWithReauth } from '../base-query-reauth'
// const { VITE_API_URL } = import.meta.env

export const Reports = createApi({
  reducerPath: 'api/reports',
  baseQuery: createBaseQueryWithReauth('reports'),
  tagTypes: ['Reports'],
  endpoints(builder) {
    return {
      courseProgress: builder.query<
        ICourseProgressResponse,
        IReportListRequest
      >({
        query: (queryParams: IReportListRequest) =>
          `/course-progress?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      getAllUserReports: builder.query<
        IGetAllUserReportsResponse,
        IGetAllUserReportsRequest
      >({
        query: (queryParams: IGetAllUserReportsRequest) =>
          `/get-all-user-reports?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      userProgress: builder.query<IUserProgressResponse, IReportListRequest>({
        query: (queryParams: IReportListRequest) =>
          `/user-progress?${new URLSearchParams(queryParams as any).toString()}`,
      }),
    }
  },
})

export const {
  useCourseProgressQuery,
  useUserProgressQuery,
  useGetAllUserReportsQuery,
} = Reports
