import {
  IAnnouncements,
  ICertificateCompliance,
  ILatestActivities,
  ITeamTasks,
  RenewCertificate,
  ReviewCertificate,
} from '../components/admin/dashboard/components/types'
import { ISignupRequests } from '../components/admin/workers/components/signups/types'

// -- Generic --
export interface IErrorResponse {
  status: number
  data: {
    statusCode: number
    timestamp: string
    path: string
    response: {
      message: string
      error: string
      statusCode: number
    }
  }
}

export interface IFetchError {
  status: 'FETCH_ERROR'
  error: string
}

//

export interface ResponseObject {
  statusCode: number
  response: unknown
  path: string
  timestamp: unknown
}

export enum EActionPageRoutes {
  ADD = 'add',
  VIEW = 'view',
  EDIT = 'edit',
}

// --- ENUMS ---

export enum EWorkType {
  EMPLOYEE = 'EMPLOYEE',
  CONTRACTOR = 'CONTRACTOR',
}

export enum YesNoEnum {
  YES = 'YES',
  NO = 'NO',
}

export enum DefaultYesNoEnum {
  DEFAULT = 'DEFAULT',
  YES = 'YES',
  NO = 'NO',
}

export enum EAssignmentGroupTypes {
  optional = 'optional',
  not_required = 'not_required',
  low = 'low',
  medium = 'medium',
  high = 'high',
  critical = 'critical',
}

export enum ECertificateStatus {
  MISSING = 'MISSING',
  APPROVED = 'APPROVED',
  PENDING = 'PENDING',
}

// Login
export interface LoginInput {
  user_name: string
  password: string
}

export interface LoginState {
  id: number
  full_name: string
  user_name: string
  role: string
  created_by: number
  access_token: string
  message?: string
  session_id?: string
  email?: string
  admin_id?: number
}

export interface LoginStateResponse extends ResponseObject {
  response: LoginState
}

// Hazwoper login

export interface HazwoperLoginRequest {
  token: string
  session_id?: string
}

export interface HazwoperLogin {
  id: number
  user_id: string
  user_name: string
  email: string
  full_name: string
  created_by: number
  role: string
  access_token: string
  session_id?: string
}

export interface HazwoperLoginResponse extends ResponseObject {
  response: HazwoperLogin
}

// Profile
export interface ProfileRequest {
  user_id: number
  main: {
    user_name?: string

    first_name?: string

    full_name?: string

    last_name?: string

    email?: string

    picture?: string

    phone?: string
  }
  contact: {
    billing_country?: string
    billing_state?: string
    billing_city?: string
    billing_address_1?: string
    billing_address_2?: string
    billing_postcode?: string
  }
}

export interface ProfileResponse extends ResponseObject {}

// User
export interface User {
  id: number
  name: string
  email: string
  role: string
  createdAt: string
  password?: string
}

export interface UserListResponse {
  response: User[]
}

export interface UserResponse {
  response: User
}

// User Module
export interface IUserEhsModuleRequest {
  user_id: number
  module_id: number
}

// User Module
export interface UserModule {
  id?: number
  user_name?: string
  module_id: number
  title: string
  name: string
  path: string
  icon: string
}

export interface UserModulesResponse {
  response: UserModule[]
}

export interface AddUserModulesResponse {
  response: UserModule
}

export interface UserRequest {
  id: number
  name: string
  email: string
  role: string
  password: string
  createdAt: string
}
export interface UserModuleRequest {
  id?: number
  user_id: number
  is_enabled: boolean
  module_id: number
  created_on: Date
  updated_on: Date
}

export interface OrderAddUserRequest {
  userDetials: {
    first_name: string
    last_name: string
    email: string
    password?: string
    user_role_id: number
    billingAddress: {
      billing_name?: string
      billing_email?: string
      billing_company?: string
      billing_country?: string
      billing_state?: string
      billing_city?: string
      billing_address_1?: string
      billing_address_2?: string
      billing_postcode?: string
    }
  }
  course_name: {
    course_name: string
  }
}

export interface OrderSwapUserRequest {
  order_id?: number
  course_id: number
  old_user_id?: number
  first_name: string
  last_name: string
  email: string
  requesting_user: number
  user_id?: number
}

// --- Workers ---

interface IGreenHand {
  greenHandIsActive: boolean
  greenHandDate?: Date
}

export enum EWorkerPasswordType {
  SEND_LOGIN_EMAIL = 'SEND_LOGIN_EMAIL',
  CREATE_TEMPORARY_PASSWORD = 'CREATE_TEMPORARY_PASSWORD',
  DONT_CREATE_PASSWORD_YET = 'DONT_CREATE_PASSWORD_YET',
}

interface IEmergencyContacts {
  name: string
  relationship?: string
  phone: string
}

export interface IEmergencyRoles {
  id: number
  role: string
  icon: string
  selected: boolean
}

interface ITemporaryPassword {
  newPassword: string
  confirmPassword: string
  sendEmail: boolean
}

export interface ICreateWorkerRequest {
  created_by?: number
  workerImage?: string
  language?: string
  timeZone: string
  password: EWorkerPasswordType
  temporaryPassword?: ITemporaryPassword
  userStatus: boolean
  userMakeAdminStatus: boolean
  greenHand: IGreenHand
  userDetails_supervisor?: number
  userDetails_firstName: string
  userDetails_lastName: string
  userDetails_userName: string
  userDetails_positions: string
  userDetails_location: string
  userDetails_hireDate?: Date
  userDetails_workType: EWorkType
  contractor_company: string
  contractor_province: string
  contractor_city: string
  contractor_address: string
  contractor_zip: string
  contactInfo_email: string
  contactInfo_ext?: string
  contactInfo_officePhone?: string
  contactInfo_cellPhone?: string
  contactInfo_homePhone?: string
  emergencyContacts?: IEmergencyContacts[]
  emergencyRoles?: IEmergencyRoles[]
  sharedNotes?: string
  hr_notes_address?: string
  hr_notes_city?: string
  hr_notes_country?: string
  hr_notes_province?: string
  hr_notes_zip_code?: string
}

export interface ICreateWorkerResponse extends ResponseObject {
  response: string
}

export interface IEmergencyRolesResponse extends ResponseObject {
  response: IEmergencyRoles[]
}

//

export interface IUpdateWorkerRequest {
  user_id: number
  created_by: number
  workerImage?: string
  language?: string
  timeZone?: string
  userStatus: boolean
  userMakeAdminStatus?: boolean
  greenHand: IGreenHand
  userDetails_supervisor?: number
  userDetails_firstName: string
  userDetails_lastName: string
  userDetails_userName: string
  userDetails_positions?: string
  userDetails_location?: string
  userDetails_hireDate?: Date
  userDetails_workType: EWorkType
  contractor_company: string
  contractor_province: string
  contractor_city: string
  contractor_address: string
  contractor_zip: string
  contactInfo_email: string
  contactInfo_ext?: string
  contactInfo_officePhone?: string
  contactInfo_cellPhone?: string
  contactInfo_homePhone?: string
  emergencyContacts?: IEmergencyContacts[]
  emergencyRoles?: IEmergencyRoles[]
  sharedNotes?: string
  //
  hr_notes_address?: string
  hr_notes_suite?: string
  hr_notes_country?: string
  hr_notes_province?: string
  hr_notes_city?: string
  hr_notes_zip_code?: string
  hr_status_release_date?: Date
  hr_status_eligible_for_hire: YesNoEnum
  hr_status_eligible_for_hire_date?: Date
  hr_status_release_reason?: string
  personal_detail_dob?: Date
  personal_detail_social?: string
  personal_detail_health?: string
  personal_detail_allergies?: string
  personal_detail_minority: YesNoEnum
  personal_detail_Indigenous: YesNoEnum
  notes?: string
  documents?: string
  groupId?: number
  userRoleId?: number
}

export interface IUpdateWorkerResponse extends ResponseObject {
  response: string
}

//

export interface IDeleteWorkerRequest {
  worker_id: number
}

export interface IDeleteWorkerResponse extends ResponseObject {
  response: string
}

//

export interface IFindWorker {
  user_id: number
  first_name: string
  last_name: string
  user_name: string
  last_login?: Date
  picture?: string
  email: string
  status: boolean
  language?: string
  time_zone: string
  password_type: EWorkerPasswordType
  green_hand_is_active: boolean
  green_hand_date?: Date
  supervisor_id?: number
  supervisor?: string
  user_details_positions?: string
  user_details_location?: string
  user_details_hire_date?: Date
  worker_type: EWorkType
  contractor_company?: string
  contractor_city?: string
  contractor_address?: string
  contractor_province?: string
  contractor_zip?: string
  contact_info_ext?: string
  contact_info_cell_phone?: string
  contact_info_home_phone?: string
  contact_info_office_phone?: string
  shared_notes?: string
  emergencyRoles: IEmergencyRoles[] | []
  emergencyContact: IEmergencyContacts[] | []
  //
  hr_notes_address?: string
  hr_notes_suite?: string
  hr_notes_country?: string
  hr_notes_province?: string
  hr_notes_city?: string
  hr_notes_zip_code?: string
  hr_status_release_date?: Date
  hr_status_eligible_for_hire: YesNoEnum
  hr_status_eligible_for_hire_date?: Date
  hr_status_release_reason?: string
  personal_detail_dob?: Date
  personal_detail_social?: string
  personal_detail_health?: string
  personal_detail_allergies?: string
  personal_detail_minority: YesNoEnum
  personal_detail_Indigenous: YesNoEnum
  notes?: string
  documents?: string
  admin_id?: null
  user_role_id?: number
  group_id?: number
}

export interface IFindWorkerRequest {
  user_id: number
}

export interface IFindWorkerResponse extends ResponseObject {
  response: IFindWorker
}

// worker-types.ts
export interface CsvWorker {
  firstName: string
  lastName: string
  userName: string
  email: string
  position: string
  phone: string
}

export interface CsvWorkerImportProps {
  onImport: (workers: CsvWorker[]) => void
}

export interface WorkerImportModalProps {
  isOpen: boolean
  onClose: () => void
  workers: CsvWorker[]
  onSubmit: (data: { workers: CsvWorker[] }) => Promise<void>
}
export interface IErrorResponse {
  error: string
  message: string
  statusCode: number
}

export interface IReviewCertificate extends ResponseObject {
  response: ReviewCertificate[]
}

export interface IRenewCertificate extends ResponseObject {
  response: RenewCertificate[]
}

export interface ITeamTasksResponse extends ResponseObject {
  response: ITeamTasks[]
}

export interface ILatestActivitiesResponse extends ResponseObject {
  response: {
    ehsNotificationsCount: number
    ehsNotificationsData: ILatestActivities[]
  }
}

export interface ICertificateComplianceResponse extends ResponseObject {
  response: {
    certificateComplianceCount: number
    certificateComplianceData: ICertificateCompliance[]
  }
}

export interface IAnnouncementsResponse extends ResponseObject {
  response: IAnnouncements[]
}

//

export interface IFindAllWorkers {
  user_id: number
  name: string
  full_name: string
  location: string
  position: string
  user_name: string
  worker_type: string
  email: string
  status: boolean
  certificateStatus: ECertificateStatus
  officePhone: string
  homePhone: string
  cellPhone: string
  supervisor: string
  hireDate: Date
  timeZone: string
  weekly_reminder?: boolean
  admin_id?: number
  makeAdmin?: boolean
  company_id?: number
  company_user_id?: number
  non_compliant_courses?: number
  compliant_courses?: number
  average_progress_percentage?: number
  inprogress_courses?: number
  picture?: string
  is_active?: boolean
  total_courses?: number
  user_role?: string
  created_on?: Date
}

export interface IFindAllWorkers {
  user_id: number
  name: string
  first_name?: string
  last_name?: string
  full_name: string
  location: string
  position: string
  user_name: string
  worker_type: string
  email: string
  status: boolean
  certificateStatus: ECertificateStatus
  officePhone: string
  homePhone: string
  cellPhone: string
  supervisor: string
  hireDate: Date
  timeZone: string
  weekly_reminder?: boolean
  admin_id?: number
  makeAdmin?: boolean
  company_id?: number
  company_user_id?: number
  non_compliant_courses?: number
  compliant_courses?: number
  average_progress_percentage?: number
  inprogress_courses?: number
  is_active?: boolean
  created_on?: Date
}

export interface IFindAllWorkersRequest {
  certificateTypeId?: number
  userId?: number
  search?: string
  page?: number
  start: number
  rows: number
  createdBy?: number
  type?: string
}

export interface IFindUniqueUsername {
  first_name: string
  last_name: string
}

// export interface IFindAllWorkersResponse extends ResponseObject {
//   response: {
//     result: IFindAllWorkers[]
//     workersCount: number
//     totalCounts:number
//   }
// }
// export interface IFindAllWorkersResponse extends ResponseObject {
//   response: {
//     result: IFindAllWorkers[]
//     workersCount: number
//     _sum: {
//       compliant_courses: number
//       inprogress_courses: number
//       non_compliant_courses: number
//     }
//     totalCounts: number
//   }
// }
export interface IFindAllWorkersResponse extends ResponseObject {
  response: {
    result: IFindAllWorkers[]
    workersCount: number
    totalCounts: {
      activeWorkersCount: number
      inactiveWorkersCount: number
    }
  }
}

export interface IFindUniqueUsernameResponse extends ResponseObject {
  response: string
}

// --- Reports ---
export interface ICourseProgressData {
  course_id: number
  course_name: string
  order_status: string
  created_on: unknown
  leader_id: number
  total_seats: number
  seats_availed: number
}
export interface IGetAllUserReportsData {
  course_id: number
  full_name: string
  course_name: string
  email: string
  status: string
  enroll_date: string
  certificate_url: string
  user_course_id: number
  user_id: number
  completion: number
  start_time: string
  completion_date: string
  certificate_expire_on: Date
  order_id: number
  exam_score?: number
  completion_time: string
  price: number
}
export interface IUserProgressData {
  full_name: string
  email: string
  order_id: string
  course_name: string
  start_time: string
  completion_date: string
  status: string
  completion: number
  certificate_url: string
  user_id: number
  course_id: number
  user_course_id: number
  is_active?: string
}

export interface ICourseProgress {
  totalCourse: number
  enrollments: number
  assigned: number
  notAssigned: number
  totalPaginationCount: number
  data: ICourseProgressData[]
}

export interface IFilterEmails {
  label: string
  value: string
}

export interface IUserProgress {
  totalUser: number
  totalCourse: number
  completed: number
  inProgress: number
  notStarted: number
  totalPaginationCount: number
  filterEmails: IFilterEmails[]
  filterCourseNames: IFilterEmails[]
  data: IUserProgressData[]
  is_active?: string
}

export interface IUserActivityTopicsProgress {
  count: number
  data: unknown[]
}

export interface IReportListRequest {
  page?: number
  start: number
  rows: number
  search: string
  user_id: number
  course_id?: number
  course_name?: string[]
  email?: string[]
  start_date?: string
  end_date?: string
  status?: string[]
  progress?: number
}
export interface IGetAllUserReportsRequest {
  user_id: number
  course_id: number
  order_id?: number
  status_type?: string
}

export interface IGetAllUserReportsResponse extends ResponseObject {
  response: {
    course_name: string
    userOrders: IGetAllUserReportsData[]
    employeesOfCourseCount: {
      pending_courses: number
      in_progress_courses: number
      completed_courses: number
      expired_courses: number
    }
    totalCount: number
  }
}
export interface IUserActivityTopicsRequest {
  first: number
  rows: number
  user_id?: number
  cid?: number
  ucid?: number
}

// export interface IGetAllUserReportsResponse extends ResponseObject {
//   response: IGetAllUserReportsData[]
// }
export interface ICourseProgressResponse extends ResponseObject {
  response: ICourseProgress
}

export interface IUserProgressResponse extends ResponseObject {
  response: IUserProgress
}

export interface IUserActivityTopicsResponse extends ResponseObject {
  response: IUserActivityTopicsProgress
}

// --- Users ---
export interface IUserListRequest {
  user_id: number
  search?: string
  page?: number
  start: number
  rows: number
}

export interface IUserList {
  user_id: number
  full_name: string
  email: string
  enrolled_in: number
  weekly_reminder: boolean
  makeAdmin: boolean
  admin_id: number
  leader_id: number
}

export interface IUserListResponse extends ResponseObject {
  response: { users: IUserList[]; usersCount: number }
}

export interface IUserListRequest {
  user_id: number
  search?: string
  page?: number
  start: number
  rows: number
}

export interface IGetUserCoursesAssigned {
  course_id: number
  course_name: string
  enroll_time: string
  course_duration?: number
  time_spent: number
  completion_date?: string | null
  course_progress: number
  status: string
  certificate_url?: string
}

export interface IGetUserCoursesAssignedRequest {
  user_id: number
}

export interface IGetUserCoursesAssignedResponse extends ResponseObject {
  response: IGetUserCoursesAssigned[]
}

export interface ISendWelcomeEmailRequest {
  user_id: number
}

export interface ISendWelcomeEmailResponse extends ResponseObject {
  response: string
}

export interface IModifyWeeklyReminderRequest {
  user_id: number
  weeklyReminder: boolean
}

export interface IModifyWeeklyReminderResponse extends ResponseObject {
  response: string
}

export interface IModifyMakeAdminRequest {
  user_id: number
  makeAdmin: boolean
  leader_id: number
}

export interface IModifyMakeAdminResponse extends ResponseObject {
  response: string
}

// --- Certificates ---

export interface IAllGetCertificateTypes {
  id: number
  name: string
}

export interface IGetAllCertificateTypesResponse extends ResponseObject {
  response: IAllGetCertificateTypes[]
}

export interface IGetHazwoperCertificateTypes {
  id: number
  course_id: number
  user_id: number
  name: string
  is_active: boolean
  assignments: any
  status: string
  approvals?: number
  schedule_for_training: boolean
  compliance: string
  certificate_url: string
  course_name: string
  full_name: string
  email: string
  expire_time: Date
  certificate_expire_on: Date
  enroll_time: Date
  course_price: number
  end_time?: number
  first_name: string
  last_name: string
}
export interface IGetCertificateTypeForUser {
  id: number
  created_by?: number
  name: string
  is_active: boolean
  category_id: string
  certificate_employee: boolean
  certificate_contractor: boolean
  expiry_value: boolean
  expiry_days: number
  auto_approve_submission: YesNoEnum
  worker_multiple_pending_submissions: YesNoEnum
  inactive_worker_expiry: YesNoEnum
  expiry_date_required: DefaultYesNoEnum
  certificate_number_required: DefaultYesNoEnum
  certificate_ehs_value: boolean
  certificate_ehs_connection: string
  training_provider_share: boolean
  training_provider_institute: string
  training_provider_webURL: string
  training_provider_contactNo: string
  training_provider_blanketPurchaseOrder: string
  training_provider_estimateLength: string
  training_provider_specialInstructions: string
  attachment_title: string
  attachment_url: string
  is_available_workers: boolean
  instructions: string
}

export interface IAddCertificateTypeRequest {
  id?: number
  name: string
  is_active?: boolean
  category_id?: string | null
  certificate_employee?: boolean
  // certificate_student?: boolean
  certificate_contractor?: boolean
  expiry_value?: boolean
  expiry_days?: number
  auto_approve_submission?: YesNoEnum
  worker_multiple_pending_submissions?: YesNoEnum
  inactive_worker_expiry?: YesNoEnum
  expiry_date_required?: DefaultYesNoEnum
  certificate_number_required?: DefaultYesNoEnum
  certificate_ehs_value?: boolean
  certificate_ehs_connection?: string
  training_provider_share?: boolean
  training_provider_institute?: string
  training_provider_webURL?: string
  training_provider_contactNo?: string
  training_provider_blanketPurchaseOrder?: string
  training_provider_estimateLength?: string
  training_provider_specialInstructions?: string
  attachment_title?: string
  attachment_url?: string
  is_available_workers?: boolean
  instructions?: string
  created_by: number
}

export interface IAddCertificateTypeResponse extends ResponseObject {
  response: string
}

export interface IGetCertificateTypesRequest {
  user_id?: number | null
  leader_id?: number | null
  from?: Date
  To?: Date
}

export interface IGetCertificateTypes {
  id: number
  name: string
  is_active: boolean
  assignments: any
  status: string
  approvals?: number
  schedule_for_training: boolean
  compliance: string
}

export interface IGetCertificateTypesResponse extends ResponseObject {
  response: {
    count: number
    data: IGetCertificateTypes[]
  }
}

export interface IGetHazwoperCertificateTypesResponse extends ResponseObject {
  response: {
    counts: {
      all: number
      expired: number
      expiring_soon: number
      valid: number
    }
    data: IGetHazwoperCertificateTypes[]
  }
}
export interface IGetCertificateTypeForUserRequest {
  id: number
}

export interface IGetCertificateTypeForUserResponse extends ResponseObject {
  response: IGetCertificateTypeForUser
}

export interface ICertificateAssignments {
  id: number
  role_id: number
  role_name: string
  type: EAssignmentGroupTypes
  active_workers: any
}

export interface ICertificateAssignmentsRequest {
  certificate_id: number
}

export interface ICertificateAssignmentsResponse extends ResponseObject {
  response: ICertificateAssignments[]
}

export interface IModifyCertificateAssignmentsRequest {
  user_id: number
  certificateTypeId: number
  assignments: { type: EAssignmentGroupTypes; role_id: number }[]
}

export interface IModifyCertificateAssignmentsResponse extends ResponseObject {
  response: string
}

//

export interface IGetCertificateApprovals {
  id: number
  certificate_type_id: number
  certificate_name: string
  status: ECertificateStatus
  is_deleted: boolean
  issue_date: Date
  expiry_date: Date
  certificate_url: string
  certificate_no?: string
  instructor_name?: string
  currency_type?: string
  cost?: number
  course_provider?: string
  notes?: string
  certificate_type: string
  user: string
  role: string
  type: string
  user_location: string
}

export interface IGetCertificateApprovalsRequest {
  certificateTypeId: number
  id?: number
}

export interface IGetCertificateApprovalsResponse extends ResponseObject {
  response: {
    approvals: IGetCertificateApprovals[]
    approvalCount: number
  }
}

//

export interface IApproveRequest {
  certificateId: number
  approverId: number
  approvalDate: Date
  action: string
  reason_for_rejection?: string | undefined
}

export interface IApproveResponse extends ResponseObject {
  response: string
}

//

export interface IWorkerUploadCertificateRequest {
  certificateTypeId: number
  certificateURL: string
  certificateName: string
  certificateNo?: string
  issueDate: Date
  neverExpire: boolean
  expiryDate?: Date
  currency?: {
    type: string
    amount: number
  }
  courseProvider?: string
  instructorName?: string
  endorsement?: string
  notes?: string
  uploadedBy: number
}

export interface IWorkerUpdateCertificateRequest {
  certificateId?: number
  certificateTypeId?: number
  certificateURL?: string
  certificateName?: string
  certificateNo?: string
  issueDate?: Date
  neverExpire?: boolean
  expiryDate?: Date
  currency?: {
    type: string
    amount: number
  }
  courseProvider?: string
  instructorName?: string
  endorsement?: string
  notes?: string
  uploadedBy: number
}

export interface IWorkerUploadCertificateResponse extends ResponseObject {
  response: string
}

//

export interface IWorkerGetCertificate {
  id: number
  name: string
  type: string
  certificate_type_id: number
  created_by: number
  status: ECertificateStatus
  priority: string
}

export interface IGetWorkerCertificateRequest {
  // page?: number
  search?: string
  start: number
  rows: number
  user_id: number
  status: 'ALL' | 'DONE' | 'TODO'
}

export interface IGetWorkerCertificateResponse extends ResponseObject {
  response: { data: IWorkerGetCertificate[]; assignmentCount: number }
}

//

export interface IDeleteCertificateSubmissionRequest {
  certificate_id: number
  user_id: number
}

export interface IDeleteCertificateSubmissionResponse extends ResponseObject {
  response: string
}

//

export interface IWorkerCertificatesUploadsHistory {
  certificate_id: number
  certificateName: string
  reason_for_rejection?: string
  certificateURL: string
  certificateNo?: string
  status: ECertificateStatus
  issueDate: Date
  expiryDate?: Date
  neverExpire: string
  courseProvider?: string
  instructor?: string
  endorsement?: string
  currency?: {
    type: string
    cost: number
  }
  notes?: string

  actionedByName?: string
  actionedByRole?: string
  approvedOnDate?: Date
}

export interface IWorkerGetCertificatesUploads {
  certificateDetails: {
    certificate_id: number
    certificateName: string
    reason_for_rejection?: string
    certificateURL: string
    certificateNo?: string
    status: ECertificateStatus
    issueDate: Date
    expiryDate?: Date
    neverExpire: string
    courseProvider?: string
    instructor?: string
    endorsement?: string
    currency?: {
      type: string
      cost: number
    }
    notes?: string
    createdOn: Date
  }
  history: IWorkerCertificatesUploadsHistory[]
}

export interface IGetCertificatesUploadsRequest {
  id: number
  user_id: number
}

export interface IGetCertificatesUploadsResponse extends ResponseObject {
  response: IWorkerGetCertificatesUploads
}

// --- Activity ---

export interface IUserActivityTopicsResponse extends ResponseObject {
  response: IUserActivityTopicsProgress
}

export interface IGetQuizDetailsData {
  id: number
  quiz_id: number
  user_id: number
  course_id: number
  user_course_id: number
  score: number
  start_time: Date
  end_time: Date
  name: string
  question_id: number
  question: string
  point: number
  answer_id: number
  answer: string
  correct: number
  time_spent?: number
}

export interface QuizDetailsResponse extends ResponseObject {
  count: number
  response: {
    lessons: []
    quiz: []
    topics: []
    user: {
      user_name: string
    }
    data: IGetQuizDetailsData[]
    userCourseData: {
      id?: number
      user_id?: number
      course_id?: number
      enroll_time?: string
      start_time?: string
      end_time?: string
      expire_time?: string
      certificate_expire_on?: string
      status: 'complete' | 'progress' | 'not started' | 'exam pending' | string
      completion?: number
      is_completed?: boolean | number
      certificate_url?: string
      free_form?: boolean
      flag?: boolean
      timer?: string
      enable_next?: boolean
      hide_timer?: boolean
      is_active: boolean
      order_id?: number
      is_duplicate?: boolean
      certificate_code?: string
      exam_attempt?: boolean
      course_name?: string
      full_name?: string
    }
  }
}

export interface IGetQuizDetailsResponse extends ResponseObject {
  response: IGetQuizDetailsData[]
}

// --- Course ---

export interface IAddCustomCourseRequest {
  title: string
  // course_category: number
  scorm: string
  thumb: string
  description: string
  created_by: number
}

export interface IAddCustomCourse {
  id: number
  title: string
  description: string
  course_category: number
  scorm: string
  thumb: string
  is_deleted: boolean
  compliance: boolean
  created_on?: Date | null
  updated_on?: Date | null
  created_by: number
}

export interface IAddCustomCourseResponse extends ResponseObject {
  response: IAddCustomCourse
}

//

export interface IEditCustomCourse {
  id: number
  title: string
  description: string
  course_category: number
  scorm: string
  thumb: string
  is_deleted: boolean
  compliance: boolean
  created_on?: Date | null
  updated_on?: Date | null
  created_by: number
}

export interface IEditCustomCourseRequest {
  id: number
  title?: string
  // course_category: number
  scorm?: string
  thumb?: string
  description?: string
}

export interface IEditCustomCourseResponse extends ResponseObject {
  response: IEditCustomCourse
}

export interface IDeleteCustomCourseRequest {
  id: number
}

export interface IDeleteCustomCourseResponse extends ResponseObject {
  response: string
}

export interface IFindAllCustomCoursesRequest {
  user_id?: number
  first: number
  rows: number
  search?: string
}

export interface IFindAllCustomCourses {
  count: number
  data: {
    id: number
    title: string
    description: string
    scorm: string
    thumb: string
    is_deleted: boolean
    compliance: boolean
    created_on?: Date | null
    updated_on?: Date | null
    created_by: number
  }[]
}

export interface IFindAllCustomCoursesResponse extends ResponseObject {
  response: IFindAllCustomCourses
}

export interface IFindOneCustomCourseRequest {
  user_id: number
  course_id: number
}

export interface IFindOneCustomCourse {
  id: number
  title: string
  description: string
  course_category: number
  scorm: string
  thumb: string
  is_deleted: boolean
  compliance: boolean
  created_on?: Date | null
  updated_on?: Date | null
  created_by: number
}

export interface IFindOneCustomCourseResponse extends ResponseObject {
  response: IFindOneCustomCourse
}

//

export interface IFindAllCoursesForScheduleTrainingRequest {
  user_id: number
}

export interface IFindAllCoursesForScheduleTraining {
  ref: number
  label: string
  group: string
}

export interface IFindAllCoursesForScheduleTrainingResponse
  extends ResponseObject {
  response: IFindAllCoursesForScheduleTraining[]
}

// --- Custom Course ---

export interface IGetCustomCoursesGroupAssignmentsRequest {
  course_id: number
}

export interface ICustomCoursesGroupAssignments {
  id: number
  positions: { roleName: string; roleId: number }
  activeWorkers: string[]
  ehs_group_type: EAssignmentGroupTypes
}

export interface IGetCustomCoursesGroupAssignmentsResponse
  extends ResponseObject {
  response: ICustomCoursesGroupAssignments[]
}

export interface IModifyCustomCoursesAssignmentsRequest {
  data: { id: number; type: EAssignmentGroupTypes }[]
  courseId: number
  createdBy: number
}

export interface IModifyCustomCoursesAssignmentsResponse
  extends ResponseObject {
  response: string
}

// --- Self Signups ---

export interface IGetSelfSignupsRequest {
  page?: number
  start: number
  rows: number
  search?: string
  created_by: number
}

export interface IGetSelfSignupsResponse extends ResponseObject {
  response: {
    count: number
    data: ISignupRequests[]
  }
}

export interface IGetPublicLocationResponse extends ResponseObject {
  response: {
    data: {
      id: number
      name: string
    }[]
  }
}

export interface IGetPublicPositionResponse extends ResponseObject {
  response: {
    id: number
    name: string
  }[]
}

export interface IEnableLocationSelfSignupRequest {
  admin_id: number
  location: boolean
}

export interface ICreateSelfSignupRequest {
  first_name: string
  last_name: string
  phone?: string
  position?: string
  location?: string
  supervisor?: string
  status?: string
  last_logged_in?: string
  created_by: number
  created_on: Date
  updated_on: Date
}
export interface IUpdateSelfSignupRequest {
  id: number
  first_name?: string
  last_name?: string
  phone?: string
  position?: string
  location?: string
  supervisor?: string
  status?: string
  last_logged_in?: string
  created_by?: number
  created_on?: Date
  updated_on?: Date
}

export interface ICreateSelfSignupResponse {
  id: number
  first_name: string
  last_name: string
  email?: string
  phone?: string
  location?: string
  position?: string
  supervisor?: string
  status?: string
  last_logged_in?: Date | string
  created_on: Date
  updated_on: Date
  created_by: number
}

export interface IEnableLocationSelfSignupResponse {
  id: number
  company_id: number
  admin_id: number
  location: boolean
}

export interface IGetEnableLocationRequest {
  admin_id: number | null
}

export interface IModifyEnableLocation {
  id: number
  location: boolean
}
