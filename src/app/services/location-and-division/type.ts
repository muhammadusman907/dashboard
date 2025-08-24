// --- Incident and Hazard ---
import { ResponseObject } from '../../types'
// import { divisions } from './../../../components/utils/helper';

export interface IAddress {
  areaName: string
  address: string
  city: string
  provinceOrState: string
  country: string
  postalCode: string
}

export interface ContactDetails {
  phoneNumber: string
  faxNumber: string
  emergencyNumber: string
}
export interface ILocationRequest {
  name?: string
  type?: string
  createdBy?: number
  locationImage?: string
  division?: string
  areaName?: string
  address?: string
  city?: string
  provinceOrState?: string
  country?: string
  postalCode?: string
  phoneNumber?: string
  faxNumber?: string
  emergencyNumber?: string
  documents?: string
  workers?: []
  location_image?: string
  province_or_state?: string
  postal_code?: string
  phone_number?: number
  fax_number?: number
  emergency_number?: number
  is_deleted?: boolean
  emergencyRoles?: {
    selected: boolean
    id: number
    role: string
    icon: string | undefined
    user_id: number
  }[]
  userId?: string

  // addressDetails?: IAddress
  // contactDetails?: ContactDetails
}
export interface IGetLocationDivisionResponse {
  division: {
    name: string
  }
  location: {
    address: string
  }
  locationCount: number
  locations?: Array<{
    id: number
    name: string
    address: string
  }>
}
export interface IDivisionRequest {
  name: string
  type: string
  createdBy: number
}
export interface IGetDivisionUpdateResponse {
  name?: string
  is_deleted?: boolean
}
export interface IGetLocationResponse {
  name: string
  type: string
}

export interface IGetLocationApiResponse {
  response: {
    data: {
      id: number
      name: string
      division: {
        id: number
        name: string
      }
      location: {
        id: number
        name: string
        address: string
      }
      locations?: Array<{
        id: number
        name: string
        address: string
      }>
    }
    locationCount: number
    name: string
    type: string
    createdBy: number
    locationImage?: string
    division?: string
    areaName: string
    address: string
    city: string
    provinceOrState: string
    country: string
    postalCode: string
    phoneNumber: string
    faxNumber: string
    emergencyNumber: string
    divisionRef: string
    postalZipCode: string
    workerImage: string
    documents: string
    workers: [{ full_name: string; email: string; user_id: string }]
    workersCount: number
    roles: [{ id: string; icon: string; selected: boolean }]
    location: {
      name: string
      type: string
      createdBy: number
      locationImage?: string
      division?: string
      areaName: string
      address: string
      city: string
      provinceOrState: string
      country: string
      postalCode: string
      phoneNumber: string
      faxNumber: string
      emergencyNumber: string
      locationCount: number
      divisionRef: string
      postalZipCode: string
      workerImage: string
      documents: string
      location_image: string
      area_name: string
      province_or_state: string
      postal_code: string
      phone_number: number
      fax_number: number
      emergency_number: number
      workers: []
      workersCount: number
      data: ILocationRequest[]
    }
  }
}
export interface IGetDivisionsResponse extends ResponseObject {
  response: {
    data: string[]
    locationCount: number
  }
}
export interface IGetDivisionResponse extends ResponseObject {
  response: {
    name: string
  }
}
export interface IGetLocationsResponse {
  response: {
    data: string[]
    locationCount: number
  }
}
