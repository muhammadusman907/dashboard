import { createApi } from '@reduxjs/toolkit/query/react'
// import { RootState } from '../store'
import {
  IAddCertificateTypeRequest,
  IAddCertificateTypeResponse,
  IGetCertificateTypesRequest,
  IGetCertificateTypesResponse,
  IGetCertificateTypeForUserRequest,
  IGetCertificateTypeForUserResponse,
  ICertificateAssignmentsResponse,
  ICertificateAssignmentsRequest,
  IModifyCertificateAssignmentsResponse,
  IModifyCertificateAssignmentsRequest,
  IGetWorkerCertificateResponse,
  IGetWorkerCertificateRequest,
  IGetCertificatesUploadsRequest,
  IGetCertificatesUploadsResponse,
  IWorkerUploadCertificateRequest,
  IWorkerUploadCertificateResponse,
  IGetCertificateApprovalsRequest,
  IGetCertificateApprovalsResponse,
  IApproveRequest,
  IApproveResponse,
  IDeleteCertificateSubmissionRequest,
  IDeleteCertificateSubmissionResponse,
  IWorkerUpdateCertificateRequest,
  IGetHazwoperCertificateTypesResponse,
  IGetAllCertificateTypesResponse,
} from '../types'
import { createBaseQueryWithReauth } from '../base-query-reauth'
// const { VITE_API_URL } = import.meta.env

export const Certificates = createApi({
  reducerPath: 'api/certificates',
  baseQuery: createBaseQueryWithReauth('certificates'),
  tagTypes: ['Certificates'],
  endpoints(builder) {
    return {
      AddCertificateType: builder.mutation<
        IAddCertificateTypeResponse,
        IAddCertificateTypeRequest
      >({
        query: (payload: IAddCertificateTypeRequest) => ({
          url: '/certificate-type',
          method: 'POST',
          body: payload,
        }),
      }),

      UpdateCertificateType: builder.mutation<
        IAddCertificateTypeResponse,
        IAddCertificateTypeRequest
      >({
        query: (payload: IAddCertificateTypeRequest) => ({
          url: `/certificate-type/${payload.id}`,
          method: 'PUT',
          body: payload,
        }),
      }),

      getCertificateAssignments: builder.query<
        ICertificateAssignmentsResponse,
        ICertificateAssignmentsRequest
      >({
        query: (queryParams: ICertificateAssignmentsRequest) =>
          `/certificate-type/${(queryParams.certificate_id as any).toString()}/assignments`,
      }),

      getCertificateTypeForUser: builder.query<
        IGetCertificateTypeForUserResponse,
        IGetCertificateTypeForUserRequest
      >({
        query: (queryParams: IGetCertificateTypeForUserRequest) =>
          `/certificate-type/${queryParams.id}`,
      }),

      getCertificateTypes: builder.query<
        IGetCertificateTypesResponse,
        IGetCertificateTypesRequest
      >({
        query: (queryParams: IGetCertificateTypesRequest) =>
          `/certificate-type?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      getHazwoperCertificateTypes: builder.query<
        IGetHazwoperCertificateTypesResponse,
        IGetCertificateTypesRequest
      >({
        query: (queryParams: IGetCertificateTypesRequest) =>
          `/hazwoper-certificate-type?${new URLSearchParams(queryParams as any).toString()}`,
      }),
      getAllCertificateTypes: builder.query<
        IGetAllCertificateTypesResponse,
        void
      >({
        query: () => `/certificate-types`,
      }),

      modifyCertificateAssignments: builder.mutation<
        IModifyCertificateAssignmentsResponse,
        IModifyCertificateAssignmentsRequest
      >({
        query: (payload: IModifyCertificateAssignmentsRequest) => ({
          url: '/assignments',
          method: 'PATCH',
          body: payload,
        }),
      }),

      getCertificateApprovals: builder.query<
        IGetCertificateApprovalsResponse,
        IGetCertificateApprovalsRequest
      >({
        query: (queryParams: IGetCertificateApprovalsRequest) =>
          `/get-approvals?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      approveRequest: builder.mutation<IApproveResponse, IApproveRequest>({
        query: (payload: IApproveRequest) => ({
          url: '/status',
          method: 'PATCH',
          body: payload,
        }),
      }),

      rejectRequest: builder.mutation<IApproveResponse, IApproveRequest>({
        query: (payload: IApproveRequest) => ({
          url: '/reject',
          method: 'PATCH',
          body: payload,
        }),
      }),

      // --- WORKER ---

      uploadCertificate: builder.mutation<
        IWorkerUploadCertificateResponse,
        IWorkerUploadCertificateRequest
      >({
        query: (payload: IWorkerUploadCertificateRequest) => ({
          url: '/worker/upload',
          method: 'POST',
          body: payload,
        }),
      }),

      updateWorkerCertificate: builder.mutation<
        IWorkerUploadCertificateResponse,
        IWorkerUpdateCertificateRequest
      >({
        query: ({
          certificateId,
          ...body
        }: IWorkerUpdateCertificateRequest) => ({
          url: `/worker/upload/${certificateId}`,
          method: 'PUT',
          body,
        }),
      }),

      getWorkerCertificates: builder.query<
        IGetWorkerCertificateResponse,
        IGetWorkerCertificateRequest
      >({
        query: (queryParams: IGetWorkerCertificateRequest) =>
          `/worker/certificates?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      getWorkerCertificatesUploads: builder.query<
        IGetCertificatesUploadsResponse,
        IGetCertificatesUploadsRequest
      >({
        query: (queryParams: IGetCertificatesUploadsRequest) =>
          `/worker/uploads?${new URLSearchParams(queryParams as any).toString()}`,
      }),

      deleteCertificateSubmission: builder.mutation<
        IDeleteCertificateSubmissionResponse,
        IDeleteCertificateSubmissionRequest
      >({
        query: (payload: IDeleteCertificateSubmissionRequest) => ({
          url: '/worker/delete-submission',
          method: 'DELETE',
          body: payload,
        }),
      }),
    }
  },
})

export const {
  useAddCertificateTypeMutation,
  useUpdateCertificateTypeMutation,
  useGetCertificateTypesQuery,
  useGetHazwoperCertificateTypesQuery,
  useGetCertificateTypeForUserQuery,
  useLazyGetCertificateTypeForUserQuery,
  useGetCertificateAssignmentsQuery,
  useModifyCertificateAssignmentsMutation,
  useGetCertificateApprovalsQuery,
  useGetWorkerCertificatesQuery,
  useUploadCertificateMutation,
  useUpdateWorkerCertificateMutation,
  useLazyGetWorkerCertificatesUploadsQuery,
  useApproveRequestMutation,
  useRejectRequestMutation,
  useDeleteCertificateSubmissionMutation,
  useGetAllCertificateTypesQuery,
} = Certificates
