export type NotificationModalProps = {
  activeTab: string
  filteredNotifications: Notification[]
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>
}

export interface ReviewCertificate {
  id: number
  user_id: number
  certificate_type_id: number
  certificate_name: string
  expiry_date: string | null
  url: string
  user_name: string
  full_name: string
  status: string
  company_id: number
  role_name: string
}

export interface RenewCertificate {
  id: number
  user_id: number
  course_id: number
  course_name: string
  course_price: number
  certificate_expire_on: string
  certificate_url: string
  user_name: string
  full_name: string
  status: string
  order_id: number
  company_id: number
  role_name: string
}

export interface Notification {
  id: number
  name: string
  role?: string
  certificateTypeId?: number
  renew_certificate_url?: string
  system?: string
  expiredDate?: string
  type?: string
  icon?: string
  bgColor?: string
  actionName?: string
  totalSeats?: number
  seatsAvailed?: number
  orderId?: number
  course_id?: number
  course_price?: number
}

export interface ITeamTasks {
  id: number
  user_id: number
  full_name: string
  company_id: number
  avg_completion_percentage: number
}

export interface ICertificateCompliance {
  id: number
  user_id: number
  course_id: number
  certificate_expire_on?: Date
  status: string
  completion: number
  is_completed: boolean | number
  certificate_url?: string | null
  is_active: boolean
}

export interface ILatestActivities {
  id: number
  user_id: number
  company_id: number
  created_at?: Date
  message: string
  full_name: string
  activity: string
  status: string
}

export interface IAnnouncements {
  id: number
  icon: string
  message: string
  highlight?: boolean
  created_at?: Date
  mark_as_read?: boolean
  company_id?: number
  created_by?: number
}
