// --- Incident and Hazard ---

import {
  EDetailsStatus,
  ELocation,
  EType,
} from '../../../components/admin/incident-and-hazard/schemas/IncidentAndHazardSchema'
import { ResponseObject } from '../../types'

export interface IAddress {
  areaName: string
  address: string
  city: string
  provinceOrState: string
  country: string
  postalCode: string
}

export interface IEhsLocation {
  location: string
}

export interface ILsd {
  quarter: string
  section: string
  township: string
  range: string
  meridian: string
}

export interface ICoordinates {
  longitude: number
  latitude: number
}

interface ILocationDetails {
  type: ELocation
  addressDetails?: IAddress
  coordinatesDetails?: ICoordinates
  lsdDetails?: ILsd
  ehsLocationDetails?: IEhsLocation
}

export interface IIncidentAndHazardRequest {
  type: EType
  eventCircumstances: {
    description: string
    dateOfIncident: Date
    timeOfIncident: {
      time: string
      timezone: string
    }
    locationDetails: ILocationDetails
  }
  involvedPeople:
    | Array<{
        people: {
          type: string
          name: string
          company?: string
        }
        involvement: string
        restrictedWork: number
        timeLost: number
        injuries?:
          | Array<{
              humanPart: string
              bodyPart: string
              injury: string
              description: string
            }>
          | undefined
        reportable: boolean
      }>
    | []
  assets: any[] | []
  environments:
    | Array<{
        environment: string
        reportable: boolean
      }>
    | []
  rootCauses: any[] | []
  details?: {
    status: EDetailsStatus
    incidentTag?: string
    vehicleIncident?: boolean
    reporter_id?: string
    leadInvestigator_id?: string
    adminNotes?: string
  }
}

export interface IIncidentAndHazardResponse extends ResponseObject {
  response: string
}
