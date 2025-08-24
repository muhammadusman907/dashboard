export interface ISignupRequests {
  id: number
  first_name: string
  last_name: string
  email?: string
  phone?: string
  location?: string
  position?: string
  supervisor?: string
  status?: string
  last_logged_in?: string
  created_on: Date
  updated_on: Date
  created_by: number
}
