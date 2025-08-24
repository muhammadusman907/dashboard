import {
  EArmPart,
  EBodyPart,
  EHeadPart,
  EHumanPart,
  EInjury,
  ELegPart,
} from '../../schemas/IncidentAndHazardSchema'

// Define options for body parts with their positions on the image
export const options = [
  {
    id: EHumanPart.HEAD,
    label: 'Head & Neck',
    style: { top: '0%', left: '45%', width: '10%', height: '15%' },
  },
  {
    id: EHumanPart.LEFT_HAND,
    label: 'Left Hand',
    style: { top: '17%', left: '30%', width: '10%', height: '40%' },
  },
  {
    id: EHumanPart.RIGHT_HAND,
    label: 'Right Hand',
    style: { top: '17%', right: '30%', width: '10%', height: '40%' },
  },
  {
    id: EHumanPart.LEFT_LEG,
    label: 'Left Leg',
    style: { top: '53%', left: '41%', width: '8%', height: '47%' },
  },
  {
    id: EHumanPart.RIGHT_LEG,
    label: 'Right Leg',
    style: { top: '53%', left: '51%', width: '8%', height: '47%' },
  },
  {
    id: EHumanPart.BODY,
    label: 'Body',
    style: { top: '17%', left: '42%', width: '16%', height: '35%' },
  },
]

// Define options for specific body parts
export const ArmOptions = [
  { ref: EArmPart.ARM_FOREARM, label: 'Arm - Forearm' },
  { ref: EArmPart.ARM_UPPER, label: 'Arm - Upper' },
  { ref: EArmPart.ELBOW, label: 'Elbow' },
  { ref: EArmPart.FINGER_INDEX, label: 'Finger - Index' },
  { ref: EArmPart.FINGER_MIDDLE, label: 'Finger - Middle' },
  { ref: EArmPart.FINGER_PINKY, label: 'Finger - Pinky' },
  { ref: EArmPart.FINGER_RING, label: 'Finger - Ring' },
  { ref: EArmPart.HAND, label: 'Hand' },
  { ref: EArmPart.THUMB, label: 'Thumb' },
  { ref: EArmPart.WRIST, label: 'Wrist' },
]

export const HeadOptions = [
  { ref: EHeadPart.BRAIN, label: 'Brain' },
  { ref: EHeadPart.EAR, label: 'Ear' },
  { ref: EHeadPart.EYE, label: 'Eye' },
  { ref: EHeadPart.FACE, label: 'Face' },
  {
    ref: EHeadPart.INTERNAL_SYSTEMS_NERVOUS,
    label: 'Internal Systems - Nervous',
  },
  { ref: EHeadPart.LIPS, label: 'Lips' },
  { ref: EHeadPart.MOUTH, label: 'Mouth' },
  { ref: EHeadPart.NECK, label: 'Neck' },
  { ref: EHeadPart.NOSE, label: 'Nose' },
  { ref: EHeadPart.SCALP, label: 'Scalp' },
  { ref: EHeadPart.TEETH, label: 'Teeth' },
  { ref: EHeadPart.TONGUE, label: 'Tongue' },
]

export const LegOptions = [
  { ref: ELegPart.ANKLE, label: 'Ankle' },
  { ref: ELegPart.BUTTOCK, label: 'Buttock' },
  { ref: ELegPart.FOOT, label: 'Foot' },
  { ref: ELegPart.KNEE, label: 'Knee' },
  { ref: ELegPart.LEG_LOWER, label: 'Leg - Lower' },
  { ref: ELegPart.LEG_UPPER, label: 'Leg - Upper' },
]

export const BodyOptions = [
  { ref: EBodyPart.ABDOMEN, label: 'Abdomen' },
  { ref: EBodyPart.BACK, label: 'Back' },
  { ref: EBodyPart.CHEST, label: 'Chest' },
  { ref: EBodyPart.GROIN, label: 'Groin' },
  { ref: EBodyPart.HIP, label: 'Hip' },
  { ref: EBodyPart.INTERNAL_SYSTEMS_LOWER, label: 'Internal Systems - Lower' },
  { ref: EBodyPart.INTERNAL_SYSTEMS_UPPER, label: 'Internal Systems - Upper' },
  { ref: EBodyPart.SHOULDER, label: 'Shoulder' },
  { ref: EBodyPart.SPINE, label: 'Spine' },
  { ref: EBodyPart.TOE_BABY, label: 'Toe - Baby' },
  { ref: EBodyPart.TOE_BIG, label: 'Toe - Big' },
  { ref: EBodyPart.TOE_LONG, label: 'Toe - Long' },
  { ref: EBodyPart.TOE_MIDDLE, label: 'Toe - Middle' },
  { ref: EBodyPart.TOE_RING, label: 'Toe - Ring' },
]

// Define options for injury types
export const injuryOptions = [
  { ref: EInjury.ABRASION_BLISTER, label: 'ABRASION BLISTER' },
  { ref: EInjury.ABRASION_SCRATCH_SCRAPE, label: 'ABRASION SCRATCH SCRAPE' },
  { ref: EInjury.AMPUTATION, label: 'AMPUTATION' },
  { ref: EInjury.ANIMAL_INSECT_BITE, label: 'ANIMAL INSECT BITE' },
  { ref: EInjury.BRUISE_CONTUSION, label: 'BRUISE CONTUSION' },
  { ref: EInjury.BURN_SCALD, label: 'BURN SCALD' },
  { ref: EInjury.CRUSHING_INJURY, label: 'CRUSHING INJURY' },
  { ref: EInjury.CUT_LACERATION, label: 'CUT LACERATION' },
  { ref: EInjury.DISLOCATION, label: 'DISLOCATION' },
  { ref: EInjury.ELECTRIC_SHOCK_BURN, label: 'ELECTRIC SHOCK BURN' },
  { ref: EInjury.FOREIGN_BODY, label: 'FOREIGN BODY' },
  { ref: EInjury.FRACTURE, label: 'FRACTURE' },
  { ref: EInjury.FROSTBITE, label: 'FROSTBITE' },
  { ref: EInjury.NEOPLASM_TUMOUR_CANCER, label: 'NEOPLASM TUMOUR CANCER' },
  { ref: EInjury.PUNCTURE, label: 'PUNCTURE' },
  { ref: EInjury.RASH_DERMATITIS, label: 'RASH DERMATITIS' },
  { ref: EInjury.SPRAIN_STRAIN_TEAR, label: 'SPRAIN STRAIN TEAR' },
]
