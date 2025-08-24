import { createApi } from '@reduxjs/toolkit/query/react'
// import { RootState } from '../store'
import { QuizDetailsResponse } from '../types'
// import { IUserActivityTopicsRequest, IUserActivityTopicsResponse } from '../types'
import { createBaseQueryWithReauth } from '../base-query-reauth'

export const UserActivity = createApi({
  reducerPath: 'api/reports-user-activity',
  baseQuery: createBaseQueryWithReauth(),
  tagTypes: ['User-Activity'],
  endpoints(builder) {
    return {
      userActivityLessonsReport: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/reports-user-activity?${queryParams ? queryParams : ''}`,
      }),
      userActivityTopicsReport: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/reports-user-activity/topic-report?${queryParams ? queryParams : ''}`,
      }),

      userActivityQuizReport: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/reports-user-activity/quiz?${queryParams ? queryParams : ''}`,
      }),
      userActivityQuizDetailReport: builder.query<QuizDetailsResponse, any>({
        query: (queryParams: any) =>
          `/reports-user-activity/quiz-detail?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      userLessonsTopic: builder.query<QuizDetailsResponse, any>({
        query: (queryParams: any) =>
          `/reports-user-activity/course-topic?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      userActivityQuizLessonTopic: builder.query<QuizDetailsResponse, any>({
        query: (queryParams: any) =>
          `/reports-user-activity/user-activity?${new URLSearchParams(queryParams as any).toString()}`,
      }),
    }
  },
})

export const {
  useUserActivityLessonsReportQuery,
  useUserActivityTopicsReportQuery,
  useUserActivityQuizReportQuery,
  useUserActivityQuizDetailReportQuery,
  useUserLessonsTopicQuery,
  useUserActivityQuizLessonTopicQuery,
} = UserActivity
