import { ERootCauseType } from '../../schemas/IncidentAndHazardSchema'

interface NestedOption {
  ref: string
  label: string
}

interface OptionGroup {
  ref: string
  label: string
  options: (NestedOption | OptionGroup)[]
}

export const getOptionsForActionConditionFactor = (
  selectedRefs: string[]
): NestedOption[] => {
  let currentOptions: (OptionGroup | NestedOption)[] = nestedOptions

  for (let i = 0; i < selectedRefs.length; i++) {
    const selectedRef = selectedRefs[i]
    const foundOption = currentOptions.find(
      (option) => option.ref === selectedRef
    ) as OptionGroup

    if (!foundOption || !('options' in foundOption)) {
      return []
    }

    currentOptions = foundOption.options
  }

  return currentOptions
    .map((option) => {
      if ('ref' in option && 'label' in option) {
        return {
          ref: option.ref,
          label: option.label,
        }
      }
      return null
    })
    .filter((item): item is { ref: string; label: string } => item !== null)
}

export const typeOptions = [
  { ref: ERootCauseType.SYSTEM, label: 'System' },
  { ref: ERootCauseType.IMMEDIATE, label: 'Immediate' },
]

// --- System Condition ---
const trainingKnowledgeTransferOptions = [
  {
    ref: 'INADEQUATE_KNOWLEDGE_TRANSFER_INABILITY_TO_COMPREHEND',
    label: 'Inadequate knowledge transfer - inability to comprehend',
  },
  {
    ref: 'INADEQUATE_KNOWLEDGE_TRANSFER_INADEQUATE_INSTRUCTOR_QUALIFICATIONS',
    label:
      'Inadequate knowledge transfer - inadequate instructor qualifications',
  },
  {
    ref: 'INADEQUATE_KNOWLEDGE_TRANSFER_INADEQUATE_TRAINING_EQUIPMENT',
    label: 'Inadequate knowledge transfer - inadequate training equipment',
  },
  {
    ref: 'INADEQUATE_KNOWLEDGE_TRANSFER_MISUNDERSTOOD_INSTRUCTIONS',
    label: 'Inadequate knowledge transfer - misunderstood instructions',
  },
  {
    ref: 'INADEQUATE_RECALL_OF_TRAINING_MATERIAL_TRAINING_NOT_REINFORCED_ON_JOB',
    label:
      'Inadequate recall of training material - training not reinforced on the job',
  },
  {
    ref: 'INADEQUATE_RECALL_OF_TRAINING_MATERIAL_INADEQUATE_REFRESHER_TRAINING_FREQUENCY',
    label:
      'Inadequate recall of training material - inadequate refresher training frequency',
  },
  {
    ref: 'INADEQUATE_TRAINING_EFFORT_INADEQUATE_TRAINING_PROGRAM_DESIGN',
    label: 'Inadequate training effort - inadequate training program design',
  },
  {
    ref: 'INADEQUATE_TRAINING_EFFORT_INADEQUATE_TRAINING_GOALS_OBJECTIVES',
    label:
      'Inadequate training effort - inadequate training goals / objectives',
  },
  {
    ref: 'INADEQUATE_TRAINING_EFFORT_INADEQUATE_NEW_EMPLOYEE_ORIENTATION',
    label: 'Inadequate training effort - inadequate new employee orientation',
  },
  {
    ref: 'INADEQUATE_TRAINING_EFFORT_INADEQUATE_INITIAL_TRAINING',
    label: 'Inadequate training effort - inadequate initial training',
  },
  {
    ref: 'INADEQUATE_TRAINING_EFFORT_INADEQUATE_MEANS_TO_DETERMINE_IF_QUALIFIED_FOR_JOB',
    label:
      'Inadequate training effort - inadequate means to determine if qualified for job',
  },
  {
    ref: 'NO_TRAINING_PROVIDED_NEED_FOR_TRAINING_NOT_IDENTIFIED',
    label: 'No training provided - need for training not identified',
  },
  {
    ref: 'NO_TRAINING_PROVIDED_TRAINING_RECORDS_INCORRECT_OR_OUT_OF_DATE',
    label: 'No training provided - training records incorrect or out of date',
  },
  {
    ref: 'NO_TRAINING_PROVIDED_NEW_WORK_METHODS_INTRODUCED_WITHOUT_TRAINING',
    label:
      'No training provided - new work methods introduced without training',
  },
  {
    ref: 'NO_TRAINING_PROVIDED_DECISION_MADE_NOT_TO_TRAIN',
    label: 'No training provided - decision made not to train',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const leadershipOptions = [
  {
    ref: 'CONFLICTING_ROLES_RESPONSIBILITIES_UNCLEAR_REPORTING_RELATIONSHIPS',
    label:
      'Conflicting roles / responsibilities - unclear reporting relationships',
  },
  {
    ref: 'CONFLICTING_ROLES_RESPONSIBILITIES_CONFLICTING_REPORTING_RELATIONSHIPS',
    label:
      'Conflicting roles / responsibilities - conflicting reporting relationships',
  },
  {
    ref: 'CONFLICTING_ROLES_RESPONSIBILITIES_UNCLEAR_ASSIGNMENT_OF_RESPONSIBILITY',
    label:
      'Conflicting roles / responsibilities - unclear assignment of responsibility',
  },
  {
    ref: 'CONFLICTING_ROLES_RESPONSIBILITIES_CONFLICTING_ASSIGNMENT_OF_RESPONSIBILITY',
    label:
      'Conflicting roles / responsibilities - conflicting assignment of responsibility',
  },
  {
    ref: 'CONFLICTING_ROLES_RESPONSIBILITIES_IMPROPER_OR_INSUFFICIENT_DELEGATION_OF_AUTHORITY',
    label:
      'Conflicting roles / responsibilities - improper or insufficient delegation of authority',
  },
  {
    ref: 'INADEQUATE_LEADERSHIP_STANDARDS_OF_PERFORMANCE_MISSING_OR_NOT_ENFORCED',
    label:
      'Inadequate leadership - standards of performance missing or not enforced',
  },
  {
    ref: 'INADEQUATE_LEADERSHIP_INADEQUATE_ACCOUNTABILITY',
    label: 'Inadequate leadership - inadequate accountability',
  },
  {
    ref: 'INADEQUATE_LEADERSHIP_INADEQUATE_OR_INCORRECT_PERFORMANCE_FEEDBACK',
    label:
      'Inadequate leadership - inadequate or incorrect performance feedback',
  },
  {
    ref: 'INADEQUATE_LEADERSHIP_INADEQUATE_WORK_SITE_WALK_THROUGH',
    label: 'Inadequate leadership - inadequate work site walk-through',
  },
  {
    ref: 'INADEQUATE_LEADERSHIP_INADEQUATE_SAFETY_PROMOTION',
    label: 'Inadequate leadership - inadequate safety promotion',
  },
  {
    ref: 'INADEQUATE_CORRECTION_OF_PRIOR_HAZARD_INCIDENT',
    label: 'Inadequate correction of prior hazard / incident',
  },
  {
    ref: 'INADEQUATE_IDENTIFICATION_OF_WORKSITE_JOB_HAZARDS',
    label: 'Inadequate identification of worksite / job hazards',
  },
  {
    ref: 'INADEQUATE_MANAGEMENT_OF_CHANGE_SYSTEM',
    label: 'Inadequate management of change system',
  },
  {
    ref: 'INADEQUATE_INCIDENT_REPORTING_INVESTIGATION_SYSTEM',
    label: 'Inadequate incident reporting / investigation system',
  },
  {
    ref: 'INADEQUATE_OR_LACK_OF_SAFETY_MEETINGS',
    label: 'Inadequate or lack of safety meetings',
  },
  {
    ref: 'INADEQUATE_PERFORMANCE_MEASUREMENT_AND_ASSESSMENT',
    label: 'Inadequate performance measurement & assessment',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const contractorManagementOptions = [
  {
    ref: 'LACK_OF_CONTRACTOR_PRE_QUALIFICATIONS',
    label: 'Lack of contractor pre-qualifications',
  },
  {
    ref: 'INADEQUATE_CONTRACTOR_PRE_QUALIFICATIONS',
    label: 'Inadequate contractor pre-qualifications',
  },
  {
    ref: 'INADEQUATE_CONTRACTOR_SELECTION',
    label: 'Inadequate contractor selection',
  },
  {
    ref: 'USE_OF_NON_APPROVED_CONTRACTOR',
    label: 'Use of non-approved contractor',
  },
  {
    ref: 'LACK_OF_JOB_OVERSIGHT',
    label: 'Lack of job oversight',
  },
  {
    ref: 'INADEQUATE_OVERSIGHT',
    label: 'Inadequate oversight',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const technicalDesignOptions = [
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_INPUT_OBSOLETE',
    label: 'Inadequate technical design - design input obsolete',
  },
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_INPUT_NOT_CORRECT',
    label: 'Inadequate technical design - design input not correct',
  },
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_INPUT_NOT_AVAILABLE',
    label: 'Inadequate technical design - design input not available',
  },
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_OUTPUT_INADEQUATE',
    label: 'Inadequate technical design - design output inadequate',
  },
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_INPUT_INFEASIBLE',
    label: 'Inadequate technical design - design input infeasible',
  },
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_OUTPUT_UNCLEAR',
    label: 'Inadequate technical design - design output unclear',
  },
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_OUTPUT_NOT_CORRECT',
    label: 'Inadequate technical design - design output not correct',
  },
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_OUTPUT_INCONSISTENT',
    label: 'Inadequate technical design - design output inconsistent',
  },
  {
    ref: 'INADEQUATE_TECHNICAL_DESIGN_NO_INDEPENDENT_REVIEW',
    label: 'Inadequate technical design - no independent design review',
  },
  {
    ref: 'INADEQUATE_STANDARDS_SPECIFICATIONS_DESIGN_CRITERIA',
    label: 'Inadequate standards, specifications and/or design criteria',
  },
  {
    ref: 'INADEQUATE_ASSESSMENT_OF_POTENTIAL_FAILURE',
    label: 'Inadequate assessment of potential failure',
  },
  {
    ref: 'INADEQUATE_ERGONOMIC_DESIGN',
    label: 'Inadequate ergonomic design',
  },
  {
    ref: 'INADEQUATE_MONITORING_OF_CONSTRUCTION',
    label: 'Inadequate monitoring of construction',
  },
  {
    ref: 'INADEQUATE_ASSESSMENT_OF_OPERATIONAL_READINESS',
    label: 'Inadequate assessment of operational readiness',
  },
  {
    ref: 'INADEQUATE_MONITORING_OF_INITIAL_OPERATION',
    label: 'Inadequate monitoring of initial operation',
  },
  {
    ref: 'INADEQUATE_EVALUATION_DOCUMENTATION_OF_CHANGE',
    label: 'Inadequate evaluation and/or documentation of change',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const maintenanceOptions = [
  {
    ref: 'INADEQUATE_WORK_PLANNING',
    label: 'Inadequate work planning',
  },
  {
    ref: 'INADEQUATE_PREVENTIVE_MAINTENANCE_ASSESSMENT_OF_NEEDS',
    label: 'Inadequate preventive maintenance - assessment of needs',
  },
  {
    ref: 'INADEQUATE_PREVENTIVE_MAINTENANCE_LUBRICATION_SERVICING',
    label: 'Inadequate preventive maintenance - lubrication / servicing',
  },
  {
    ref: 'INADEQUATE_PREVENTIVE_MAINTENANCE_ADJUSTMENT_ASSEMBLY',
    label: 'Inadequate preventive maintenance - adjustment / assembly',
  },
  {
    ref: 'INADEQUATE_PREVENTIVE_MAINTENANCE_CLEANING_RESURFACING',
    label: 'Inadequate preventive maintenance - cleaning / resurfacing',
  },
  {
    ref: 'INADEQUATE_REPAIR_COMMUNICATION_OF_NEEDED_REPAIR',
    label: 'Inadequate repair - communication of needed repair',
  },
  {
    ref: 'INADEQUATE_REPAIR_SCHEDULING_OF_WORK',
    label: 'Inadequate repair - scheduling of work',
  },
  {
    ref: 'INADEQUATE_REPAIR_EXAMINATION_OF_PARTS',
    label: 'Inadequate repair - examination of parts',
  },
  {
    ref: 'INADEQUATE_REPAIR_PARTS_SUBSTITUTION',
    label: 'Inadequate repair - parts substitution',
  },
  {
    ref: 'EXCESSIVE_WEAR_AND_TEAR_INADEQUATE_PLANNING_FOR_USE',
    label: 'Excessive wear and tear - inadequate planning for use',
  },
  {
    ref: 'EXCESSIVE_WEAR_AND_TEAR_EXTENSION_OF_SERVICE_LIFE',
    label: 'Excessive wear and tear - extension of service life',
  },
  {
    ref: 'EXCESSIVE_WEAR_AND_TEAR_IMPROPER_LOADING',
    label: 'Excessive wear and tear - improper loading',
  },
  {
    ref: 'EXCESSIVE_WEAR_AND_TEAR_USE_BY_UNTRAINED_PEOPLE',
    label: 'Excessive wear and tear - use by untrained people',
  },
  {
    ref: 'EXCESSIVE_WEAR_AND_TEAR_USE_FOR_WRONG_PURPOSE',
    label: 'Excessive wear and tear - use for wrong purpose',
  },
  {
    ref: 'INADEQUATE_REFERENCE_MATERIALS_OR_PUBLICATIONS',
    label: 'Inadequate reference materials or publications',
  },
  {
    ref: 'INADEQUATE_AUDIT_INSPECTION_MONITORING_NO_DOCUMENTATION',
    label: 'Inadequate audit / inspection / monitoring - no documentation',
  },
  {
    ref: 'INADEQUATE_AUDIT_INSPECTION_MONITORING_NO_CORRECTION_RESPONSIBILITY_ASSIGNED',
    label:
      'Inadequate audit / inspection / monitoring - no correction responsibility assigned',
  },
  {
    ref: 'INADEQUATE_AUDIT_INSPECTION_MONITORING_NO_ACCOUNTABILITY_FOR_CORRECTIVE_ACTION',
    label:
      'Inadequate audit / inspection / monitoring - no accountability for corrective action',
  },
  {
    ref: 'INADEQUATE_JOB_PLACEMENT_APPROPRIATE_PERSONNEL_NOT_IDENTIFIED',
    label: 'Inadequate job placement - appropriate personnel not identified',
  },
  {
    ref: 'INADEQUATE_JOB_PLACEMENT_APPROPRIATE_PERSONNEL_NOT_AVAILABLE',
    label: 'Inadequate job placement - appropriate personnel not available',
  },
  {
    ref: 'INADEQUATE_JOB_PLACEMENT_APPROPRIATE_PERSONNEL_NOT_PROVIDED',
    label: 'Inadequate job placement - appropriate personnel not provided',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const materialOptions = [
  {
    ref: 'INCORRECT_ITEM_RECEIVED_INADEQUATE_SPECIFICATIONS_TO_VENDOR',
    label: 'Incorrect item received - inadequate specifications to vendor',
  },
  {
    ref: 'INCORRECT_ITEM_RECEIVED_INADEQUATE_SPECIFICATIONS_ON_REQUISITION',
    label: 'Incorrect item received - inadequate specifications on requisition',
  },
  {
    ref: 'INCORRECT_ITEM_RECEIVED_INADEQUATE_CONTROL_ON_CHANGES_TO_ORDERS',
    label: 'Incorrect item received - inadequate control on changes to orders',
  },
  {
    ref: 'INCORRECT_ITEM_RECEIVED_UNAUTHORIZED_SUBSTITUTION',
    label: 'Incorrect item received - unauthorized substitution',
  },
  {
    ref: 'INCORRECT_ITEM_RECEIVED_INADEQUATE_PRODUCT_ACCEPTANCE_REQUIREMENTS',
    label:
      'Incorrect item received - inadequate product acceptance requirements',
  },
  {
    ref: 'INCORRECT_ITEM_RECEIVED_NO_ACCEPTANCE_VERIFICATION_PERFORMED',
    label: 'Incorrect item received - no acceptance verification performed',
  },
  {
    ref: 'INADEQUATE_RESEARCH_ON_MATERIALS_EQUIPMENT',
    label: 'Inadequate research on materials / equipment',
  },
  {
    ref: 'INADEQUATE_MODE_OR_ROUTE_OF_SHIPMENT',
    label: 'Inadequate mode or route of shipment',
  },
  {
    ref: 'IMPROPER_HANDLING_OF_MATERIALS',
    label: 'Improper handling of materials',
  },
  {
    ref: 'IMPROPER_STORAGE_OF_MATERIALS_OR_SPARE_PARTS',
    label: 'Improper storage of materials or spare parts',
  },
  {
    ref: 'INADEQUATE_MATERIAL_PACKAGING',
    label: 'Inadequate material packaging',
  },
  {
    ref: 'MATERIAL_SHELF_LIFE_EXCEEDED',
    label: 'Material shelf life exceeded',
  },
  {
    ref: 'IMPROPER_IDENTIFICATION_OF_HAZARDOUS_MATERIALS',
    label: 'Improper identification of hazardous materials',
  },
  {
    ref: 'IMPROPER_SALVAGE_AND_OR_WASTE_DISPOSAL',
    label: 'Improper salvage and/or waste disposal',
  },
  {
    ref: 'INADEQUATE_USE_OF_SAFETY_AND_HEALTH_DATA',
    label: 'Inadequate use of safety and health data',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const toolsAndEquipmentOptions = [
  {
    ref: 'INADEQUATE_ASSESSMENT_OF_NEEDS_AND_RISKS',
    label: 'Inadequate assessment of needs and risks',
  },
  {
    ref: 'INADEQUATE_HUMAN_FACTORS_ERGONOMICS_CONSIDERATIONS',
    label: 'Inadequate human factors / ergonomics considerations',
  },
  {
    ref: 'INADEQUATE_STANDARDS_OR_SPECIFICATIONS',
    label: 'Inadequate standards or specifications',
  },
  {
    ref: 'INADEQUATE_AVAILABILITY',
    label: 'Inadequate availability',
  },
  {
    ref: 'INADEQUATE_ADJUSTMENT_REPAIR_MAINTENANCE',
    label: 'Inadequate adjustment / repair / maintenance',
  },
  {
    ref: 'INADEQUATE_SALVAGE_AND_RECLAMATION',
    label: 'Inadequate salvage and reclamation',
  },
  {
    ref: 'INADEQUATE_REMOVAL_REPLACEMENT_OF_UNSUITABLE_ITEMS',
    label: 'Inadequate removal / replacement of unsuitable items',
  },
  {
    ref: 'NO_EQUIPMENT_RECORD_HISTORY',
    label: 'No equipment record history',
  },
  {
    ref: 'INADEQUATE_EQUIPMENT_RECORD_HISTORY',
    label: 'Inadequate equipment record history',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const proceduresStandardsPracticesOptions = [
  {
    ref: 'LACK_OF_PSP_FOR_TASK_LACK_OF_DEFINED_RESPONSIBILITY',
    label: 'Lack of PSP for the task - lack of defined responsibility for PSP',
  },
  {
    ref: 'LACK_OF_PSP_FOR_TASK_LACK_OF_JOB_SAFETY_ANALYSIS',
    label: 'Lack of PSP for the task - lack of job safety analysis',
  },
  {
    ref: 'LACK_OF_PSP_FOR_TASK_INADEQUATE_JOB_SAFETY_ANALYSIS',
    label: 'Lack of PSP for the task - inadequate job safety analysis',
  },
  {
    ref: 'INADEQUATE_DEVELOPMENT_OF_PSP_INADEQUATE_COORDINATION',
    label:
      'Inadequate development of PSP - inadequate coordination with process / equipment design',
  },
  {
    ref: 'INADEQUATE_DEVELOPMENT_OF_PSP_INADEQUATE_EMPLOYEE_INVOLVEMENT',
    label:
      'Inadequate development of PSP - inadequate employee involvement in the development',
  },
  {
    ref: 'INADEQUATE_DEVELOPMENT_OF_PSP_INADEQUATE_DEFINITION_OF_CORRECTIVE_ACTIONS',
    label:
      'Inadequate development of PSP - inadequate definition of corrective actions',
  },
  {
    ref: 'INADEQUATE_DEVELOPMENT_OF_PSP_INADEQUATE_FORMAT_FOR_EASY_USE',
    label: 'Inadequate development of PSP - inadequate format for easy use',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_CONTRADICTORY_REQUIREMENTS',
    label:
      'Inadequate implementation of PSP due to deficiencies - contradictory requirements',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_CONFUSING_FORMAT',
    label:
      'Inadequate implementation of PSP due to deficiencies - confusing format',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_MORE_THAN_ONE_ACTION_PER_STEP',
    label:
      'Inadequate implementation of PSP due to deficiencies - more than one action per step',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_NO_CHECK_OFF_SPACES',
    label:
      'Inadequate implementation of PSP due to deficiencies - no check-off spaces provided',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_INACCURATE_SEQUENCE',
    label:
      'Inadequate implementation of PSP due to deficiencies - inaccurate sequence of steps',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_CONFUSING_INSTRUCTIONS',
    label:
      'Inadequate implementation of PSP due to deficiencies - confusing instructions',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_TECHNICAL_ERROR_MISSING_STEPS',
    label:
      'Inadequate implementation of PSP due to deficiencies - technical error / missing steps',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_EXCESSIVE_REFERENCES',
    label:
      'Inadequate implementation of PSP due to deficiencies - excessive references',
  },
  {
    ref: 'INADEQUATE_IMPLEMENTATION_OF_PSP_POTENTIAL_SITUATIONS_NOT_COVERED',
    label:
      'Inadequate implementation of PSP due to deficiencies - potential situations not covered',
  },
  {
    ref: 'INADEQUATE_ENFORCEMENT_OF_PSP_INADEQUATE_MONITORING',
    label: 'Inadequate enforcement of PSP - inadequate monitoring of work',
  },
  {
    ref: 'INADEQUATE_ENFORCEMENT_OF_PSP_INADEQUATE_SUPERVISORY_KNOWLEDGE',
    label: 'Inadequate enforcement of PSP - inadequate supervisory knowledge',
  },
  {
    ref: 'INADEQUATE_ENFORCEMENT_OF_PSP_NON_COMPLIANCE_NOT_CORRECTED',
    label: 'Inadequate enforcement of PSP - non-compliance not corrected',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_OF_PSP_INCOMPLETE_DISTRIBUTION',
    label:
      'Inadequate communication of PSP - incomplete distribution to work groups',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_OF_PSP_INADEQUATE_TRANSLATION',
    label:
      'Inadequate communication of PSP - inadequate translation to appropriate languages',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_OF_PSP_INCOMPLETE_INTEGRATION_WITH_TRAINING',
    label:
      'Inadequate communication of PSP - incomplete integration with training',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_OF_PSP_OUT_OF_DATE_REVISIONS',
    label:
      'Inadequate communication of PSP - out of date revisions still in use',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const communicationOptions = [
  {
    ref: 'INADEQUATE_HORIZONTAL_COMMUNICATION',
    label: 'Inadequate horizontal communication between peers',
  },
  {
    ref: 'INADEQUATE_VERTICAL_COMMUNICATION',
    label: 'Inadequate vertical communication between supervisor and person',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_BETWEEN_ORGANIZATIONS',
    label: 'Inadequate communication between different organizations',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_BETWEEN_WORK_GROUPS',
    label: 'Inadequate communication between work groups',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_BETWEEN_SHIFTS',
    label: 'Inadequate communication between shifts',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_METHODS',
    label: 'Inadequate communication methods',
  },
  {
    ref: 'NO_COMMUNICATION_METHOD_AVAILABLE',
    label: 'No communication method available',
  },
  {
    ref: 'INCORRECT_INSTRUCTIONS',
    label: 'Incorrect instructions',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_JOB_TURNOVER',
    label: 'Inadequate communication to job turnover',
  },
  {
    ref: 'INADEQUATE_COMMUNICATION_SAFETY_HEALTH_DATA',
    label:
      'Inadequate communication of safety and health data, regulations or guidelines',
  },
  {
    ref: 'STANDARD_TERMINOLOGY_NOT_USED',
    label: 'Standard terminology not used',
  },
  {
    ref: 'VERIFICATION_TECHNIQUES_NOT_USED',
    label: 'Verification / repeat back techniques not used',
  },
  {
    ref: 'MESSAGES_TOO_LONG',
    label: 'Messages too long',
  },
  {
    ref: 'SPEECH_INTERFERENCE',
    label: 'Speech interference',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

// --- Personal Factor ---
const physicalCapabilityOptions = [
  {
    ref: 'VISION_DEFICIENCY',
    label: 'Vision deficiency',
  },
  {
    ref: 'HEARING_DEFICIENCY',
    label: 'Hearing deficiency',
  },
  {
    ref: 'OTHER_SENSORY_DEFICIENCY',
    label: 'Other sensory deficiency',
  },
  {
    ref: 'REDUCED_RESPIRATORY_CAPACITY',
    label: 'Reduced respiratory capacity',
  },
  {
    ref: 'OTHER_PERMANENT_PHYSICAL_DISABILITY',
    label: 'Other permanent physical disability',
  },
  {
    ref: 'TEMPORARY_DISABILITY',
    label: 'Temporary disability',
  },
  {
    ref: 'INABILITY_TO_SUSTAIN_BODY_POSITIONS',
    label: 'Inability to sustain body positions',
  },
  {
    ref: 'RESTRICTED_RANGE_OF_BODY_MOVEMENT',
    label: 'Restricted range of body movement',
  },
  {
    ref: 'SUBSTANCE_SENSITIVITIES_OR_ALLERGIES',
    label: 'Substance sensitivities or allergies',
  },
  {
    ref: 'INADEQUATE_SIZE_OR_STRENGTH',
    label: 'Inadequate size or strength',
  },
  {
    ref: 'DIMINISHED_CAPACITY_DUE_TO_MEDICATION',
    label: 'Diminished capacity due to medication',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]
const physicalConditionOptions = [
  {
    ref: 'PREVIOUS_INJURY_OR_ILLNESS',
    label: 'Previous injury or illness',
  },
  {
    ref: 'FATIGUE_DUE_TO_WORKLOAD',
    label: 'Fatigue - due to workload',
  },
  {
    ref: 'FATIGUE_DUE_TO_LACK_OF_REST',
    label: 'Fatigue - due to lack of rest',
  },
  {
    ref: 'FATIGUE_DUE_TO_SENSORY_OVERLOAD',
    label: 'Fatigue - due to sensory overload',
  },
  {
    ref: 'DIMINISHED_PERFORMANCE_DUE_TO_TEMPERATURE_EXTREMES',
    label: 'Diminished performance - due to temperature extremes',
  },
  {
    ref: 'DIMINISHED_PERFORMANCE_DUE_TO_OXYGEN_DEFICIENCY',
    label: 'Diminished performance - due to oxygen deficiency',
  },
  {
    ref: 'DIMINISHED_PERFORMANCE_DUE_TO_ATMOSPHERIC_PRESSURE_VARIATION',
    label: 'Diminished performance - due to atmospheric pressure variation',
  },
  {
    ref: 'BLOOD_SUGAR_INSUFFICIENCY',
    label: 'Blood sugar insufficiency',
  },
  {
    ref: 'IMPAIRMENT_DUE_TO_DRUG_OR_ALCOHOL_USE',
    label: 'Impairment due to drug or alcohol use',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const mentalStateOptions = [
  {
    ref: 'POOR_JUDGMENT',
    label: 'Poor judgment',
  },
  {
    ref: 'MEMORY_FAILURE',
    label: 'Memory failure',
  },
  {
    ref: 'POOR_COORDINATION_OR_REACTION_TIME',
    label: 'Poor coordination or reaction time',
  },
  {
    ref: 'EMOTIONAL_DISTURBANCE',
    label: 'Emotional disturbance',
  },
  {
    ref: 'FEARS_OR_PHOBIAS',
    label: 'Fears or phobias',
  },
  {
    ref: 'LOW_MECHANICAL_APTITUDE',
    label: 'Low mechanical aptitude',
  },
  {
    ref: 'LOW_LEARNING_APTITUDE',
    label: 'Low learning aptitude',
  },
  {
    ref: 'INFLUENCED_BY_MEDICATION',
    label: 'Influenced by medication',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const mentalStressOptions = [
  {
    ref: 'PREOCCUPATION_WITH_PROBLEMS',
    label: 'Preoccupation with problems',
  },
  {
    ref: 'FRUSTRATION',
    label: 'Frustration',
  },
  {
    ref: 'CONFUSING_DIRECTIONS_DEMANDS',
    label: 'Confusing directions / demands',
  },
  {
    ref: 'CONFLICTING_DIRECTIONS_DEMANDS',
    label: 'Conflicting directions / demands',
  },
  {
    ref: 'MEANINGLESS_OR_DEGRADING_ACTIVITIES',
    label: 'Meaningless or degrading activities',
  },
  {
    ref: 'EMOTIONAL_OVERLOAD',
    label: 'Emotional overload',
  },
  {
    ref: 'EXTREME_JUDGMENT_DECISION_DEMANDS',
    label: 'Extreme judgment / decision demands',
  },
  {
    ref: 'EXTREME_CONCENTRATION_PERCEPTION_DEMANDS',
    label: 'Extreme concentration / perception demands',
  },
  {
    ref: 'EXTREME_BOREDOM',
    label: 'Extreme boredom',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const behaviorOptions = [
  {
    ref: 'IMPROPER_PERFORMANCE_REWARDED_TIME_EFFORT',
    label: 'Improper performance is rewarded - saves time or effort',
  },
  {
    ref: 'IMPROPER_PERFORMANCE_REWARDED_AVOIDS_DISCOMFORT',
    label: 'Improper performance is rewarded - avoids discomfort',
  },
  {
    ref: 'IMPROPER_PERFORMANCE_REWARDED_GAINS_ATTENTION',
    label: 'Improper performance is rewarded - gains attention',
  },
  {
    ref: 'IMPROPER_SUPERVISORY_EXAMPLE',
    label: 'Improper supervisory example',
  },
  {
    ref: 'INADEQUATE_IDENTIFICATION_CRITICAL_SAFE_BEHAVIORS',
    label: 'Inadequate identification of critical safe behaviors',
  },
  {
    ref: 'INADEQUATE_REINFORCEMENT_CRITICAL_SAFE_BEHAVIORS_CRITICIZED',
    label:
      'Inadequate reinforcement of critical safe behaviors - proper performance is criticized',
  },
  {
    ref: 'INADEQUATE_REINFORCEMENT_CRITICAL_SAFE_BEHAVIORS_PEER_PRESSURE',
    label:
      'Inadequate reinforcement of critical safe behaviors - inappropriate peer pressure',
  },
  {
    ref: 'INADEQUATE_REINFORCEMENT_CRITICAL_SAFE_BEHAVIORS_FEEDBACK',
    label:
      'Inadequate reinforcement of critical safe behaviors - inadequate performance feedback',
  },
  {
    ref: 'INADEQUATE_REINFORCEMENT_CRITICAL_SAFE_BEHAVIORS_DISCIPLINARY',
    label:
      'Inadequate reinforcement of critical safe behaviors - inadequate disciplinary process',
  },
  {
    ref: 'INAPPROPRIATE_AGGRESSION',
    label: 'Inappropriate aggression',
  },
  {
    ref: 'IMPROPER_USE_PRODUCTION_INCENTIVES',
    label: 'Improper use of production incentives',
  },
  {
    ref: 'SUPERVISOR_IMPLIED_HASTE',
    label: 'Supervisor implied haste',
  },
  {
    ref: 'EMPLOYEE_PERCEIVED_HASTE',
    label: 'Employee perceived haste',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const skillLevelOptions = [
  {
    ref: 'INADEQUATE_ASSESSMENT_REQUIRED_SKILLS',
    label: 'Inadequate assessment of required skills',
  },
  {
    ref: 'INADEQUATE_PRACTICE_SKILL',
    label: 'Inadequate practice of skill',
  },
  {
    ref: 'INFREQUENT_PERFORMANCE_SKILL',
    label: 'Infrequent performance of skill',
  },
  {
    ref: 'LACK_COACHING_SKILL',
    label: 'Lack of coaching on skill',
  },
  {
    ref: 'INSUFFICIENT_REVIEW_INSTRUCTION_ESTABLISH_SKILL',
    label: 'Insufficient review of instruction to establish skill',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

// --- Action ---
const followingProceduresOptions = [
  {
    ref: 'VIOLATION_BY_INDIVIDUAL',
    label: 'Violation by individual',
  },
  {
    ref: 'VIOLATION_BY_GROUP',
    label: 'Violation by group',
  },
  {
    ref: 'VIOLATION_BY_SUPERVISOR',
    label: 'Violation by supervisor',
  },
  {
    ref: 'OPERATION_OF_EQUIPMENT_WITHOUT_AUTHORITY',
    label: 'Operation of equipment without authority',
  },
  {
    ref: 'IMPROPER_POSITION_OR_POSTURE_FOR_TASK',
    label: 'Improper position or posture for the task',
  },
  {
    ref: 'OVEREXERTION_OF_PHYSICAL_CAPABILITY',
    label: 'Overexertion of physical capability',
  },
  {
    ref: 'WORK_OR_MOTION_AT_IMPROPER_SPEED',
    label: 'Work or motion at improper speed',
  },
  {
    ref: 'IMPROPER_LIFTING',
    label: 'Improper lifting',
  },
  {
    ref: 'IMPROPER_LOADING',
    label: 'Improper loading',
  },
  {
    ref: 'SHORTCUTS',
    label: 'Shortcuts',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const useOfToolsOrEquipmentOptions = [
  {
    ref: 'IMPROPER_USE_OF_EQUIPMENT',
    label: 'Improper use of equipment',
  },
  {
    ref: 'IMPROPER_USE_OF_TOOLS',
    label: 'Improper use of tools',
  },
  {
    ref: 'USE_OF_DEFECTIVE_EQUIPMENT_AWARE',
    label: 'Use of defective equipment (aware)',
  },
  {
    ref: 'USE_OF_DEFECTIVE_TOOLS_AWARE',
    label: 'Use of defective tools (aware)',
  },
  {
    ref: 'IMPROPER_PLACEMENT_OF_TOOLS_EQUIPMENT_OR_MATERIALS',
    label: 'Improper placement of tools, equipment or materials',
  },
  {
    ref: 'OPERATION_OF_EQUIPMENT_AT_IMPROPER_SPEED',
    label: 'Operation of equipment at improper speed',
  },
  {
    ref: 'SERVICING_OF_EQUIPMENT_IN_OPERATION',
    label: 'Servicing of equipment in operation',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const useOfProtectiveMethodsOptions = [
  {
    ref: 'LACK_OF_KNOWLEDGE_OF_HAZARDS',
    label: 'Lack of knowledge of hazards present',
  },
  {
    ref: 'PPE_NOT_USED',
    label: 'Personal protective equipment not used',
  },
  {
    ref: 'IMPROPER_USE_OF_PPE',
    label: 'Improper use of personal protective equipment',
  },
  {
    ref: 'SERVICING_ENERGIZED_EQUIPMENT',
    label: 'Servicing of energized equipment',
  },
  {
    ref: 'EQUIPMENT_OR_MATERIALS_NOT_SECURED',
    label: 'Equipment or materials not secured',
  },
  {
    ref: 'DISABLED_SAFETY_DEVICES',
    label: 'Disabled guards, warning systems or safety devices',
  },
  {
    ref: 'REMOVAL_OF_SAFETY_DEVICES',
    label: 'Removal of guards, warning systems or safety devices',
  },
  {
    ref: 'PPE_NOT_AVAILABLE',
    label: 'Personal protective equipment not available',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const inattentionLackOfAwarenessOptions = [
  {
    ref: 'IMPROPER_DECISION_MAKING',
    label: 'Improper decision making or lack of judgment',
  },
  {
    ref: 'DISTRACTED_BY_OTHER_CONCERNS',
    label: 'Distracted by other concerns',
  },
  {
    ref: 'INATTENTION_TO_SURROUNDINGS',
    label: 'Inattention to footing and surroundings',
  },
  {
    ref: 'HORSEPLAY',
    label: 'Horseplay',
  },
  {
    ref: 'ACTS_OF_VIOLENCE',
    label: 'Acts of violence',
  },
  {
    ref: 'FAILURE_TO_WARN',
    label: 'Failure to warn',
  },
  {
    ref: 'DRUG_OR_ALCOHOL_USE',
    label: 'Use of drugs or alcohol',
  },
  {
    ref: 'ROUTINE_ACTIVITY_WITHOUT_THOUGHT',
    label: 'Routine activity without thought',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

// --- Condition ---
const protectiveSystemOptions = [
  {
    ref: 'INADEQUATE_GUARDS_OR_PROTECTIVE_DEVICES',
    label: 'Inadequate guards or protective devices',
  },
  {
    ref: 'DEFECTIVE_GUARDS_OR_PROTECTIVE_DEVICES',
    label: 'Defective guards or protective devices',
  },
  {
    ref: 'INADEQUATE_PERSONAL_PROTECTIVE_EQUIPMENT',
    label: 'Inadequate personal protective equipment',
  },
  {
    ref: 'DEFECTIVE_PERSONAL_PROTECTIVE_EQUIPMENT',
    label: 'Defective personal protective equipment',
  },
  {
    ref: 'INADEQUATE_WARNING_SYSTEMS',
    label: 'Inadequate warning systems',
  },
  {
    ref: 'DEFECTIVE_WARNING_SYSTEMS',
    label: 'Defective warning systems',
  },
  {
    ref: 'INADEQUATE_ISOLATION_OF_PROCESS_OR_EQUIPMENT',
    label: 'Inadequate isolation of process or equipment',
  },
  {
    ref: 'INADEQUATE_SAFETY_DEVICES',
    label: 'Inadequate safety devices',
  },
  {
    ref: 'DEFECTIVE_SAFETY_DEVICES',
    label: 'Defective safety devices',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const toolsEquipmentVehiclesOptions = [
  {
    ref: 'DEFECTIVE_EQUIPMENT',
    label: 'Defective equipment',
  },
  {
    ref: 'INADEQUATE_EQUIPMENT',
    label: 'Inadequate equipment',
  },
  {
    ref: 'IMPROPERLY_PREPARED_EQUIPMENT',
    label: 'Improperly prepared equipment',
  },
  {
    ref: 'DEFECTIVE_TOOLS',
    label: 'Defective tools',
  },
  {
    ref: 'INADEQUATE_TOOLS',
    label: 'Inadequate tools',
  },
  {
    ref: 'IMPROPERLY_PREPARED_TOOLS',
    label: 'Improperly prepared tools',
  },
  {
    ref: 'DEFECTIVE_VEHICLE',
    label: 'Defective vehicle',
  },
  {
    ref: 'INADEQUATE_VEHICLE_FOR_PURPOSE',
    label: 'Inadequate vehicle for the purpose',
  },
  {
    ref: 'IMPROPERLY_PREPARED_VEHICLE',
    label: 'Improperly prepared vehicle',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

const workEnvironmentOptions = [
  {
    ref: 'FIRE_OR_EXPLOSION',
    label: 'Fire or explosion',
  },
  {
    ref: 'NOISE',
    label: 'Noise',
  },
  {
    ref: 'ENERGIZED_ELECTRICAL_SYSTEMS',
    label: 'Energized electrical systems',
  },
  {
    ref: 'ENERGIZED_SYSTEMS_NON_ELECTRICAL',
    label: 'Energized systems, other than electrical',
  },
  {
    ref: 'RADIATION',
    label: 'Radiation',
  },
  {
    ref: 'TEMPERATURE_EXTREMES',
    label: 'Temperature extremes',
  },
  {
    ref: 'HAZARDOUS_CHEMICALS',
    label: 'Hazardous chemicals',
  },
  {
    ref: 'MECHANICAL_HAZARDS',
    label: 'Mechanical hazards',
  },
  {
    ref: 'STORMS_OR_ACTS_OF_NATURE',
    label: 'Storms or acts of nature',
  },
  {
    ref: 'SLIPPERY_FLOORS_OR_WALKWAYS',
    label: 'Slippery floors or walkways',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]
const workplaceLayoutOptions = [
  {
    ref: 'CONGESTION_OR_RESTRICTED_MOTION',
    label: 'Congestion or restricted motion',
  },
  {
    ref: 'INADEQUATE_OR_EXCESSIVE_ILLUMINATION',
    label: 'Inadequate or excessive illumination',
  },
  {
    ref: 'INADEQUATE_VENTILATION',
    label: 'Inadequate ventilation',
  },
  {
    ref: 'UNPROTECTED_HEIGHT',
    label: 'Unprotected height',
  },
  {
    ref: 'INADEQUATE_WORKPLACE_LAYOUT_CONTROLS',
    label: 'Inadequate work place layout - controls less than adequate',
  },
  {
    ref: 'INADEQUATE_WORKPLACE_LAYOUT_DISPLAYS',
    label: 'Inadequate work place layout - displays less than adequate',
  },
  {
    ref: 'INADEQUATE_WORKPLACE_LAYOUT_LABELS',
    label: 'Inadequate work place layout - labels less than adequate',
  },
  {
    ref: 'INADEQUATE_WORKPLACE_LAYOUT_LOCATIONS',
    label: 'Inadequate work place layout - locations out of reach or sight',
  },
  {
    ref: 'INADEQUATE_WORKPLACE_LAYOUT_CONFLICTING_INFO',
    label: 'Inadequate work place layout - conflicting information presented',
  },
  {
    ref: 'OTHER',
    label: 'Other',
  },
]

export const nestedOptions: OptionGroup[] = [
  // System
  {
    ref: 'SYSTEM',
    label: 'System',
    options: [
      {
        ref: 'CONDITION',
        label: 'Condition',
        options: [
          {
            ref: '1',
            label: 'Training / Knowledge Transfer',
            options: trainingKnowledgeTransferOptions,
          },
          {
            ref: '2',
            label: 'Leadership',
            options: leadershipOptions,
          },
          {
            ref: '3',
            label: 'Contractor Management',
            options: contractorManagementOptions,
          },
          {
            ref: '4',
            label: 'Technical Design',
            options: technicalDesignOptions,
          },
          {
            ref: '5',
            label: 'Maintenance',
            options: maintenanceOptions,
          },
          {
            ref: '6',
            label: 'Material',
            options: materialOptions,
          },
          {
            ref: '7',
            label: 'Tools / Equipment',
            options: toolsAndEquipmentOptions,
          },
          {
            ref: '8',
            label: 'Procedures / Standards / Practices',
            options: proceduresStandardsPracticesOptions,
          },
          {
            ref: '9',
            label: 'Communication',
            options: communicationOptions,
          },
        ],
      },
      {
        ref: 'PERSONAL_FACTOR',
        label: 'Personal Factor',
        options: [
          {
            ref: '1',
            label: 'Physical Capability',
            options: physicalCapabilityOptions,
          },
          {
            ref: '2',
            label: 'Physical Condition',
            options: physicalConditionOptions,
          },
          {
            ref: '3',
            label: 'Mental State',
            options: mentalStateOptions,
          },
          {
            ref: '4',
            label: 'Mental Stress',
            options: mentalStressOptions,
          },
          {
            ref: '5',
            label: 'Behavior',
            options: behaviorOptions,
          },
          {
            ref: '5',
            label: 'Skill Level',
            options: skillLevelOptions,
          },
        ],
      },
    ],
  },
  // Immediate
  {
    ref: 'IMMEDIATE',
    label: 'Immediate',
    options: [
      {
        ref: 'ACTION',
        label: 'Action',
        options: [
          {
            ref: '1',
            label: 'Following Procedures',
            options: followingProceduresOptions,
          },
          {
            ref: '2',
            label: 'Use of Tools or Equipment',
            options: useOfToolsOrEquipmentOptions,
          },
          {
            ref: '3',
            label: 'Use of Protective Methods',
            options: useOfProtectiveMethodsOptions,
          },
          {
            ref: '4',
            label: 'Inattention / Lack of Awareness',
            options: inattentionLackOfAwarenessOptions,
          },
        ],
      },
      {
        ref: 'CONDITION',
        label: 'Condition',
        options: [
          {
            ref: '1',
            label: 'Protective Systems',
            options: protectiveSystemOptions,
          },
          {
            ref: '2',
            label: 'Tools, Equipment, Vehicles',
            options: toolsEquipmentVehiclesOptions,
          },
          {
            ref: '3',
            label: 'Work Environment',
            options: workEnvironmentOptions,
          },
          {
            ref: '4',
            label: 'Workplace Layout',
            options: workplaceLayoutOptions,
          },
        ],
      },
    ],
  },
]
