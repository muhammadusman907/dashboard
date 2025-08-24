import * as z from 'zod'
import { divisions } from '../../../utils/helper'

export enum ELocation {
  ADDRESS = 'ADDRESS',
  COORDINATES = 'COORDINATES',
  LSD = 'LSD',
  EHS_LOCATION = 'EHS_LOCATION',
}

export enum EDetailsStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
}

export enum EType {
  HAZARD = 'HAZARD',
  NEAR_MISS = 'NEAR_MISS',
  INCIDENT = 'INCIDENT',
}

export enum EPeopleInvolvement {
  EMPLOYEE = 'EMPLOYEE',
  CONTRACTOR = 'CONTRACTOR',
  MEMBER_OF_PUBLIC = 'MEMBER_OF_PUBLIC',
}

export enum EInvolvement {
  NEAR_LOSS = 'NEAR_LOSS',
  ILLNESS = 'ILLNESS',
  MEDICAL_TREATMENT = 'MEDICAL_TREATMENT',
  FIRST_AID = 'FIRST_AID',
  FATALITY = 'FATALITY',
  WITNESS = 'WITNESS',
  VIOLATION = 'VIOLATION',
  WORK_REFUSAL = 'WORK_REFUSAL',
  BYSTANDER = 'BYSTANDER',
  RESPONDER = 'RESPONDER',
  SUPERVISOR_ON_SITE = 'SUPERVISOR_ON_SITE',
  CONTRIBUTOR = 'CONTRIBUTOR',
}

export enum EHumanPart {
  HEAD = 'HEAD',
  BODY = 'BODY',
  RIGHT_HAND = 'RIGHT_HAND',
  LEFT_HAND = 'LEFT_HAND',
  RIGHT_LEG = 'RIGHT_LEG',
  LEFT_LEG = 'LEFT_LEG',
}

export enum EHeadPart {
  BRAIN = 'BRAIN',
  EAR = 'EAR',
  EYE = 'EYE',
  FACE = 'FACE',
  INTERNAL_SYSTEMS_NERVOUS = 'INTERNAL_SYSTEMS_NERVOUS',
  LIPS = 'LIPS',
  MOUTH = 'MOUTH',
  NECK = 'NECK',
  NOSE = 'NOSE',
  SCALP = 'SCALP',
  TEETH = 'TEETH',
  TONGUE = 'TONGUE',
}

export enum EArmPart {
  ARM_FOREARM = 'ARM_FOREARM',
  ARM_UPPER = 'ARM_UPPER',
  ELBOW = 'ELBOW',
  FINGER_INDEX = 'FINGER_INDEX',
  FINGER_MIDDLE = 'FINGER_MIDDLE',
  FINGER_PINKY = 'FINGER_PINKY',
  FINGER_RING = 'FINGER_RING',
  HAND = 'HAND',
  THUMB = 'THUMB',
  WRIST = 'WRIST',
}

export enum ELegPart {
  ANKLE = 'ANKLE',
  BUTTOCK = 'BUTTOCK',
  FOOT = 'FOOT',
  KNEE = 'KNEE',
  LEG_LOWER = 'LEG_LOWER',
  LEG_UPPER = 'LEG_UPPER',
}

export enum EBodyPart {
  ABDOMEN = 'ABDOMEN',
  BACK = 'BACK',
  CHEST = 'CHEST',
  GROIN = 'GROIN',
  HIP = 'HIP',
  INTERNAL_SYSTEMS_LOWER = 'INTERNAL_SYSTEMS_LOWER',
  INTERNAL_SYSTEMS_UPPER = 'INTERNAL_SYSTEMS_UPPER',
  SHOULDER = 'SHOULDER',
  SPINE = 'SPINE',
  TOE_BABY = 'TOE_BABY',
  TOE_BIG = 'TOE_BIG',
  TOE_LONG = 'TOE_LONG',
  TOE_MIDDLE = 'TOE_MIDDLE',
  TOE_RING = 'TOE_RING',
}

export enum EInjury {
  ABRASION_BLISTER = 'ABRASION_BLISTER',
  ABRASION_SCRATCH_SCRAPE = 'ABRASION_SCRATCH_SCRAPE',
  AMPUTATION = 'AMPUTATION',
  ANIMAL_INSECT_BITE = 'ANIMAL_INSECT_BITE',
  BRUISE_CONTUSION = 'BRUISE_CONTUSION',
  BURN_SCALD = 'BURN_SCALD',
  CRUSHING_INJURY = 'CRUSHING_INJURY',
  CUT_LACERATION = 'CUT_LACERATION',
  DISLOCATION = 'DISLOCATION',
  ELECTRIC_SHOCK_BURN = 'ELECTRIC_SHOCK_BURN',
  FOREIGN_BODY = 'FOREIGN_BODY',
  FRACTURE = 'FRACTURE',
  FROSTBITE = 'FROSTBITE',
  NEOPLASM_TUMOUR_CANCER = 'NEOPLASM_TUMOUR_CANCER',
  PUNCTURE = 'PUNCTURE',
  RASH_DERMATITIS = 'RASH_DERMATITIS',
  SPRAIN_STRAIN_TEAR = 'SPRAIN_STRAIN_TEAR',
}

export enum EAssetStatus {
  MINOR_DAMAGE = 'MINOR_DAMAGE',
  MAJOR_DAMAGE = 'MAJOR_DAMAGE',
  DESTROYED = 'DESTROYED',
  UNDAMAGED = 'UNDAMAGED',
  THEFT = 'THEFT',
  BREAK_IN = 'BREAK_IN',
}

export enum EEnvironment {
  LIQUID_SPILL_LEAK = 'LIQUID_SPILL_LEAK',
  FIRE_EXPLOSION = 'FIRE_EXPLOSION',
  GAS_RELEASE_LEAK = 'GAS_RELEASE_LEAK',
  FUEL_MIX = 'FUEL_MIX',
}

export enum ERootCauseType {
  SYSTEM = 'SYSTEM',
  IMMEDIATE = 'IMMEDIATE',
}

//

export const SelectionSchema = z.object({
  ref: z.string(),
  label: z.string(),
  group: z.string().optional(),
})

const LocationSchema = z.object({
  ref: z.nativeEnum(ELocation),
  label: z.string(),
  group: z.string().optional(),
})

const AddressSchema = z.object({
  areaName: z.string(),
  address: z.string(),
  city: z.string(),
  provinceOrState: z.string(),
  country: z.string(),
  postalCode: z.string(),
})

const LSDSchema = z.object({
  quarter: SelectionSchema,
  section: z.string(),
  township: z.string(),
  range: z.string(),
  meridian: SelectionSchema,
})

const CoordinatesSchema = z.object({
  longitude: z.coerce.number(),
  latitude: z.coerce.number(),
})

const EhsLocationSchema = z.object({
  location: SelectionSchema.optional().default({
    ref: divisions[0].ref,
    label: divisions[0].label,
  }),
})

const LocationDetailSchema = z
  .union([
    z.object({
      type: z.literal(ELocation.ADDRESS),
      details: AddressSchema,
    }),
    z.object({
      type: z.literal(ELocation.COORDINATES),
      details: CoordinatesSchema,
    }),
    z.object({
      type: z.literal(ELocation.LSD),
      details: LSDSchema,
    }),
    z.object({
      type: z.literal(ELocation.EHS_LOCATION),
      details: EhsLocationSchema,
    }),
  ])
  .optional()
  .default({
    type: ELocation.ADDRESS,
    details: AddressSchema.parse({
      areaName: '',
      address: '',
      city: '',
      provinceOrState: '',
      country: '',
      postalCode: '',
    }),
  })

const eventCircumstancesSchema = z.object({
  description: z
    .string()
    .min(1, { message: 'Description must have some text.' })
    .max(4000, { message: 'Description must not exceed 4000 characters.' }),
  dateOfIncident: z.date({ message: 'invalid date' }),
  timeOfIncident: z.object({
    time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
      message: 'Invalid time format. Use HH:MM',
    }),
    timezone: SelectionSchema,
  }),
  location: LocationSchema,
  locationDetails: LocationDetailSchema,
})

const InjurySchema = z
  .object({
    humanPart: z.nativeEnum(EHumanPart).optional(),
    bodyPart: z
      .object({
        ref: z
          .nativeEnum(EHeadPart)
          .or(z.nativeEnum(EArmPart))
          .or(z.nativeEnum(ELegPart))
          .or(z.nativeEnum(EBodyPart)),
        label: z.string(),
      })
      .optional(),
    injury: z
      .object({
        ref: z.nativeEnum(EInjury),
        label: z.string(),
      })
      .optional(),
    description: z.string().optional(),
  })
  .optional()
  .refine(
    (bodyPart) =>
      bodyPart?.humanPart && !bodyPart?.bodyPart?.ref ? false : true,
    {
      message: 'This field is required.',
      path: ['bodyPart'],
    }
  )
  .refine(
    (injury) => (injury?.humanPart && !injury?.injury?.ref ? false : true),
    {
      message: 'This field is required.',
      path: ['injury'],
    }
  )

const InvolvedPeopleSchema = z.object({
  people: z
    .object({
      type: z
        .object({
          ref: z.nativeEnum(EPeopleInvolvement),
          label: z.string(),
        })
        .optional()
        .refine((data) => (data?.ref ? true : false), {
          message: 'Type is required.',
          path: ['ref'],
        }),
      name: SelectionSchema.optional(),
      company: z.string().optional(),
    })
    .refine((data) => (data?.type?.ref && data?.name?.ref ? true : false), {
      message: 'Name is required.',
      path: ['name'],
    }),
  involvement: z
    .object({
      ref: z.nativeEnum(EInvolvement).optional(),
      label: z.string(),
    })
    .refine((data) => (data.ref ? true : false), {
      message: 'Involvement is required.',
      path: ['involvement'],
    }),
  restrictedWork: z.number().nonnegative().max(10000).optional(),
  timeLost: z.number().nonnegative().max(10000).optional(),
  injuries: z.array(InjurySchema).optional(),
  reportable: z.boolean().default(false),
})

const AssetsSchema = z.object({
  cost: z.coerce.number().nonnegative().max(1000000000).optional(),
  includeInactive: z.boolean().default(false),
  reportable: z.boolean().default(false),
  asset: SelectionSchema.optional().refine(
    (asset) => (asset?.ref ? true : false),
    {
      message: 'Asset is required.',
      path: ['asset'],
    }
  ),
  status: z.object({
    ref: z.nativeEnum(EAssetStatus),
    label: z.string(),
  }),
})

const EnvironmentSchema = z.object({
  environment: z
    .object({
      ref: z.nativeEnum(EEnvironment),
      label: z.string(),
    })
    .optional()
    .refine((environment) => (environment?.ref ? true : false), {
      message: 'Environment is required.',
      path: ['environment'],
    }),
  reportable: z.boolean().default(false),
})

const RootCauseSchema = z.object({
  type: z
    .object({
      ref: z.nativeEnum(ERootCauseType),
      label: z.string(),
    })
    .optional(),
  category: SelectionSchema.optional(),
  actionConditionFactor: SelectionSchema.optional(),
  cause: SelectionSchema.optional(),
})

const detailsSchema = z.object({
  status: z.nativeEnum(EDetailsStatus),
  incidentTag: z.string().optional().default(''),
  reporter: SelectionSchema.optional(),
  leadInvestigator: SelectionSchema.optional(),
  vehicleIncident: z.boolean().default(false),
  adminNotes: z
    .string()
    .max(1000, { message: 'Admin Notes must not exceed 1000 characters.' })
    .default('')
    .optional(),
})

export const incidentAndHazardSchema = z.object({
  // Column 1
  type: z.nativeEnum(EType),
  eventCircumstances: eventCircumstancesSchema,
  photo: z.string().optional(),
  involvedPeople: z.array(InvolvedPeopleSchema).optional().default([]),
  assets: z.array(AssetsSchema).optional().default([]),
  environments: z.array(EnvironmentSchema).optional().default([]),
  rootCauses: z.array(RootCauseSchema).optional().default([]),
  // Column 2
  details: detailsSchema,
})

export type IncidentAndHazardSchema = z.infer<typeof incidentAndHazardSchema>
