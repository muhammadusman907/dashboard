import { createApi } from '@reduxjs/toolkit/query/react'
// import { RootState } from '../store'
import {
  IAddCustomCourseRequest,
  IAddCustomCourseResponse,
  IDeleteCustomCourseRequest,
  IDeleteCustomCourseResponse,
  IEditCustomCourseRequest,
  IEditCustomCourseResponse,
  IFindAllCoursesForScheduleTrainingRequest,
  IFindAllCoursesForScheduleTrainingResponse,
  IFindAllCustomCoursesRequest,
  IFindAllCustomCoursesResponse,
  IFindOneCustomCourseRequest,
  IFindOneCustomCourseResponse,
  IGetCustomCoursesGroupAssignmentsRequest,
  IGetCustomCoursesGroupAssignmentsResponse,
  IModifyCustomCoursesAssignmentsRequest,
  IModifyCustomCoursesAssignmentsResponse,
} from '../types'
import { createBaseQueryWithReauth } from '../base-query-reauth'
import { OrdersByCourseResponse } from '../../components/admin/orders/components/addUserInCourse'
// const { VITE_API_URL } = import.meta.env

export const Courses = createApi({
  reducerPath: 'api/courses',
  baseQuery: createBaseQueryWithReauth(),
  tagTypes: ['Courses'],
  endpoints(builder) {
    return {
      createCourse: builder.mutation<
        IAddCustomCourseResponse,
        IAddCustomCourseRequest
      >({
        query: (payload: IAddCustomCourseRequest) => ({
          url: 'courses/custom',
          method: 'POST',
          body: payload,
        }),
      }),

      editCustomCourse: builder.mutation<
        IEditCustomCourseResponse,
        IEditCustomCourseRequest
      >({
        query: (payload: IEditCustomCourseRequest) => ({
          url: '/courses/custom',
          method: 'PATCH',
          body: payload,
        }),
      }),

      deleteCustomCourse: builder.mutation<
        IDeleteCustomCourseResponse,
        IDeleteCustomCourseRequest
      >({
        query: (payload: IDeleteCustomCourseRequest) => ({
          url: '/courses/custom',
          method: 'DELETE',
          body: payload,
        }),
      }),

      courses: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/courses?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      customcourses: builder.query<
        IFindAllCustomCoursesResponse,
        IFindAllCustomCoursesRequest
      >({
        query: (queryParams: IFindAllCustomCoursesRequest) =>
          `/courses/custom?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      findAllCoursesForScheduleTraining: builder.query<
        IFindAllCoursesForScheduleTrainingResponse,
        IFindAllCoursesForScheduleTrainingRequest
      >({
        query: (queryParams) =>
          `/courses/courses-for-schedule-training?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      findOneCustomCourse: builder.query<
        IFindOneCustomCourseResponse,
        IFindOneCustomCourseRequest
      >({
        query: (queryParams: IFindOneCustomCourseRequest) =>
          `/courses/custom/find-one?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      getCustomCourseAssignments: builder.query<
        IGetCustomCoursesGroupAssignmentsResponse,
        IGetCustomCoursesGroupAssignmentsRequest
      >({
        query: (queryParams: IGetCustomCoursesGroupAssignmentsRequest) =>
          `/courses/custom/assignments?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      modifyCustomCourseAssignments: builder.mutation<
        IModifyCustomCoursesAssignmentsResponse,
        IModifyCustomCoursesAssignmentsRequest
      >({
        query: (payload: IModifyCustomCoursesAssignmentsRequest) => ({
          url: '/courses/custom/assignments',
          method: 'PATCH',
          body: payload,
        }),
      }),

      myCourses: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/courses/mycourse?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      ordersBycourse: builder.query<OrdersByCourseResponse, any>({
        query: (queryParams: any) =>
          `/courses/course-orders?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      globalCourses: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/courses/globalcourses?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      courseview: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/courses/${queryParams ? queryParams : ''}`,
      }),
      courseDetailView: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/courses/detail/${queryParams ? queryParams : ''}`,
      }),
      searchcourse: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/courses/search?${queryParams ? queryParams : ''}`,
      }),
      courseanalytics: builder.query<any[], any>({
        query: (queryParams: any) =>
          `/courses/analytics?${queryParams ? queryParams : ''}`,
      }),
    }
  },
})

export const {
  useCreateCourseMutation,
  useLazyFindOneCustomCourseQuery,
  useEditCustomCourseMutation,
  useDeleteCustomCourseMutation,
  useCustomcoursesQuery,
  useGetCustomCourseAssignmentsQuery,
  useModifyCustomCourseAssignmentsMutation,
  useCoursesQuery,
  useLazyCoursesQuery,
  useMyCoursesQuery,
  useOrdersBycourseQuery,
  useLazyMyCoursesQuery,
  useCourseanalyticsQuery,
  useLazySearchcourseQuery,
  useCourseviewQuery,
  useCourseDetailViewQuery,
  useSearchcourseQuery,
  useFindAllCoursesForScheduleTrainingQuery,
  useGlobalCoursesQuery,
} = Courses
