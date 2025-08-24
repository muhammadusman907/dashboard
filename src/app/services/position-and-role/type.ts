// --- Incident and Hazard ---
import { ResponseObject } from '../../types'
// import { divisions } from './../../../components/utils/helper';
export interface IGetPositionsApiResponse extends ResponseObject {
  response: {
    data: {
      position: {
        name: string
        report_to: string
        job_description: string
        position_color: string
        admin_notes: string
        active: boolean
      }
    }
    positionCount: number
    allPositions: []
  }
}
export interface IGetPositionApiResponse extends ResponseObject {
  response: {
    position: {
      name: string
      report_to: string
      job_description: string
      position_color: string
      admin_notes: string
      active: boolean
    }
    positionCount: number
    allPositions: []
  }
}

export interface IPositionRequest {
  name?: string
  type?: string
  createdBy?: number
  reportTo?: string
  userId?: string
  positionColor?: string
  jobDescription?: string
  is_active?: boolean
  adminNotes?: string
  is_deleted?: boolean
}
export interface IGetPositionsResponse {
  response: {
    data: string[]
    locationCount: number
    name: string
  }
  name: string
  user_list: string
  active: boolean
}
