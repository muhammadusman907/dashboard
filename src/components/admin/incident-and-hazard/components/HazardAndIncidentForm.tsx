// Import necessary dependencies and components
import { FC, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form } from '../../../ui/form'
import CustomAccordionTable, {
  AccordionTableHandle,
} from '../../../ui/CustomAccordionTable'
import CustomAccordion from '../../../ui/CustomAccordion'
import {
  EAssetStatus,
  EDetailsStatus,
  ELocation,
  EType,
  incidentAndHazardSchema,
  IncidentAndHazardSchema,
} from '../schemas/IncidentAndHazardSchema'
import EventCircumstances from './event-circumstances/EventCircumstances'
import Details from './details'
import { Button } from '../../../ui/button'
import Photo from './photo'
import { errorMessageHandling, isValidImageType } from '../../../utils/helper'
import { deleteFile, uploadCognitoImage } from '../../../utils/lib/s3Service'
import InvolvedPeople from './involved-people/InvolvedPeople'
import Assets from './assets/Assets'
import Environment from './environment/Environment'
import { Separator } from '../../../ui/separator'
import RootCause from './root-cause/RootCause'
import { useParams } from 'react-router-dom'
import { useCreateIncidentAndHazardMutation } from '../../../../app/services/incident-and-hazard'
import { useToast } from '../../../ui/use-toast'
import {
  IAddress,
  ICoordinates,
  IEhsLocation,
  ILsd,
} from '../../../../app/services/incident-and-hazard/types'

// Define the HazardAndIncidentForm component
const HazardAndIncidentForm: FC = () => {
  const { type, id } = useParams<{ type: EType; id: string }>()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [optimizeFileImage, setOptimizeImageFile] = useState<File | null>(null)
  const [isPeopleModalOpen, setIsPeopleModalOpen] = useState(false)
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false)
  const [isEnvironmentModalOpen, setIsEnvironmentModalOpen] = useState(false)

  const InvolvedPeopleAccordionRef = useRef<AccordionTableHandle>(null)
  const AssetsAccordionRef = useRef<AccordionTableHandle>(null)
  const EnvironmentAccordionRef = useRef<AccordionTableHandle>(null)
  const RootCauseAccordionRef = useRef<AccordionTableHandle>(null)

  // Initialize the form using react-hook-form
  const form = useForm<IncidentAndHazardSchema>({
    resolver: zodResolver(incidentAndHazardSchema),
    defaultValues: {
      type: type?.toUpperCase() as EType,
      details: {
        status: EDetailsStatus.CLOSED,
      },
      eventCircumstances: {
        description: '',
        timeOfIncident: {
          time: '12:05',
          timezone: {
            ref: 'America/Chicago',
            label: 'UTC-05:00 America/Chicago (CDT)',
          },
        },
        location: {
          ref: ELocation.ADDRESS,
          label: 'ADDRESS',
        },
      },
    },
  })

  // --- APIs ---
  const [createAssetMutation, { isLoading }] =
    useCreateIncidentAndHazardMutation()

  useEffect(() => {
    setIsSubmitting(isLoading)
  }, [isLoading])

  const uploadOnS3Handler = async (originalFile: any) => {
    if (originalFile?.name) {
      const isImage = isValidImageType(originalFile?.type)
      if (!isImage) return

      const response = await uploadCognitoImage(originalFile)

      if (!response?.success)
        return console.log('response.message', response?.message)

      const nftSource = {
        image: '',
      }

      nftSource.image = response?.data as string

      return nftSource
    } else {
      return console.log('Please Select Image')
    }
  }

  const handleAddPersonRow = () => {
    form.setValue('involvedPeople', [
      ...(form.getValues('involvedPeople') || []),
      {
        people: {
          type: undefined,
          name: undefined,
          company: '',
        },
        involvement: { label: '' },
        restrictedWork: 0,
        timeLost: 0,
        injuries: [],
        reportable: false,
      },
    ])
  }

  const handleAddAssetRow = () => {
    form.setValue('assets', [
      ...(form.getValues('assets') || []),
      {
        asset: undefined,
        cost: 0,
        includeInactive: false,
        reportable: false,
        status: {
          ref: EAssetStatus.UNDAMAGED,
          label: 'Undamaged',
        },
      },
    ])
  }

  const handleAddEnvironmentRow = () => {
    form.setValue('environments', [
      ...(form.getValues('environments') || []),
      {
        environment: undefined,
        reportable: false,
      },
    ])
  }

  const handleAddRootCauseRow = () => {
    const currentRootCauses = form?.getValues('rootCauses') || []
    form.setValue('rootCauses', [
      ...currentRootCauses,
      {
        type: undefined,
        category: undefined,
        actionConditionFactor: undefined,
        cause: undefined,
      },
    ])
  }

  // Function to handle form submission
  async function onSubmit(values: IncidentAndHazardSchema) {
    // Your submission logic here
    const photoExists = values.photo !== '' && optimizeFileImage
    if (photoExists) {
      const nftSource = await uploadOnS3Handler(optimizeFileImage)
      values.photo = nftSource ? nftSource?.image : ''
    }
    const LocationCategory =
      values.eventCircumstances.location.ref === ELocation.ADDRESS
        ? {
            addressDetails: values.eventCircumstances.locationDetails
              .details as IAddress,
          }
        : values.eventCircumstances.location.ref === ELocation.COORDINATES
          ? {
              coordinatesDetails: values.eventCircumstances.locationDetails
                .details as ICoordinates,
            }
          : values.eventCircumstances.location.ref === ELocation.EHS_LOCATION
            ? {
                ehsLocationDetails: {
                  location: (
                    values.eventCircumstances.locationDetails.details as any
                  )?.location?.ref,
                } as IEhsLocation,
              }
            : {
                lsdDetails: {
                  quarter: (
                    values.eventCircumstances.locationDetails.details as any
                  )?.quarter?.ref,
                  meridian: (
                    values.eventCircumstances.locationDetails.details as any
                  )?.meridian?.ref,
                  section: (
                    values.eventCircumstances.locationDetails.details as any
                  ).section,
                  township: (
                    values.eventCircumstances.locationDetails.details as any
                  ).township as any,
                  range: (
                    values.eventCircumstances.locationDetails.details as any
                  ).range as any,
                } as ILsd,
              }

    const payload = {
      // Map the values according to IIncidentAndHazardRequest structure
      type: values.type,
      eventCircumstances: {
        description: values.eventCircumstances.description,
        dateOfIncident: values.eventCircumstances.dateOfIncident,
        timeOfIncident: {
          time: values.eventCircumstances.timeOfIncident.time,
          timezone: values.eventCircumstances.timeOfIncident.timezone.ref,
        },
        locationDetails: {
          type: values.eventCircumstances.locationDetails.type,
          ...LocationCategory,
        },
      },
      involvedPeople: values.involvedPeople.map((person) => ({
        // Map person properties as needed
        people: {
          type: person.people.type?.ref || '',
          name: person.people.name?.ref || '', // this will be red
          company: person.people.company,
        },
        involvement: person.involvement.ref || '',
        restrictedWork: person.restrictedWork || 0,
        timeLost: person.timeLost || 0,
        injuries: person.injuries?.map((injury) => ({
          humanPart: injury?.humanPart || '',
          bodyPart: injury?.bodyPart?.ref || '',
          injury: injury?.injury?.ref || '',
          description: injury?.description || '',
        })),
        reportable: person.reportable || false,
      })),
      assets: values.assets.map((asset) => ({
        // Map asset properties as needed
        asset: asset.asset?.ref,
        cost: asset.cost,
        includeInactive: asset.includeInactive,
        reportable: asset.reportable,
        status: asset.status.ref,
      })),
      environments: values.environments.map((environment) => ({
        // Map environment properties as needed
        environment: environment.environment?.ref || '',
        reportable: environment.reportable,
      })),
      rootCauses: values.rootCauses.map((cause) => ({
        // Map root cause properties as needed
        type: cause.type?.ref,
        category: cause.category?.ref,
        actionConditionFactor: cause.actionConditionFactor?.ref,
        cause: cause.cause?.ref,
      })),
      photo: values.photo,
      details: {
        ...values.details,
        status: values.details.status,
        reporter_id: values.details.reporter?.ref,
        leadInvestigator_id: values.details.leadInvestigator?.ref,
      },
    }

    createAssetMutation(payload)
      .unwrap()
      .then((resp) => {
        toast({
          title: 'Success',
          description: resp.response,
        })
      })
      .catch((e: any) => {
        if (photoExists) deleteFile(String(values.photo))
        toast({
          variant: 'destructive',
          title: 'Operation Failed',
          description: errorMessageHandling(e),
        })
      })
  }

  console.log(form.formState.errors)
  // Render the component
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2 p-4">
        <div className="flex flex-wrap justify-between items-center rounded bg-white p-4 mb-4 shadow">
          <p className="text-lg font-semibold capitalize">
            {type} ID: {id}
          </p>
          <Button
            type="submit"
            disabled={isSubmitting}
            className={`flex justify-center items-center gap-2 text-black bg-yellow-300 p-2 rounded`}
          >
            <i className="fa-solid fa-floppy-disk text-lg" />
            <p className="capitalize">save {type}</p>
          </Button>
        </div>
        <div className="flex flex-col md:flex-row gap-6 h-full">
          <div className="w-full space-y-6">
            {/* Event Circumstances Accordion */}
            <CustomAccordion title="EVENT CIRCUMSTANCES">
              <EventCircumstances form={form} />
            </CustomAccordion>

            {/* Photo Accordion */}
            <CustomAccordion title="PHOTO">
              <Photo form={form} setOptimizeImageFile={setOptimizeImageFile} />
            </CustomAccordion>

            {/* People Involved Accordion */}
            {isPeopleModalOpen && (
              <CustomAccordionTable
                count={form.watch('involvedPeople')?.length || 0}
                title="PEOPLE INVOLVED"
                icon="fa-solid fa-user"
                ref={InvolvedPeopleAccordionRef}
                onAddClick={handleAddPersonRow}
              >
                <InvolvedPeople
                  form={form}
                  handleAddRow={handleAddPersonRow}
                  onHeaderClick={() =>
                    InvolvedPeopleAccordionRef.current?.triggerClick()
                  }
                />
              </CustomAccordionTable>
            )}

            {/* Assets Accordion */}
            {isAssetModalOpen && (
              <CustomAccordionTable
                count={form.watch('assets')?.length || 0}
                title="ASSETS INVOLVED"
                icon="fa-solid fa-screwdriver-wrench"
                ref={AssetsAccordionRef}
                onAddClick={handleAddAssetRow}
              >
                <Assets
                  form={form}
                  handleAddRow={handleAddAssetRow}
                  onHeaderClick={() =>
                    AssetsAccordionRef.current?.triggerClick()
                  }
                />
              </CustomAccordionTable>
            )}

            {/* Environment Accordion */}
            {isEnvironmentModalOpen && (
              <CustomAccordionTable
                count={form.watch('environments')?.length || 0}
                title="ENVIRONMENT"
                icon="fa-solid fa-earth-americas"
                ref={EnvironmentAccordionRef}
                onAddClick={handleAddEnvironmentRow}
              >
                <Environment
                  form={form}
                  handleAddRow={handleAddEnvironmentRow}
                  onHeaderClick={() =>
                    EnvironmentAccordionRef.current?.triggerClick()
                  }
                />
              </CustomAccordionTable>
            )}

            {(!isPeopleModalOpen ||
              !isAssetModalOpen ||
              !isEnvironmentModalOpen) && (
              <div className="bg-white rounded-lg p-3 flex justify-evenly flex-wrap gap-2">
                {!isPeopleModalOpen && (
                  <Button
                    className="flex items-center gap-2 text-black text-sm bg-gray-200"
                    onClick={() => setIsPeopleModalOpen(true)}
                  >
                    <i className="fa-solid fa-user" />
                    <p>Add People</p>
                  </Button>
                )}
                {!isAssetModalOpen && (
                  <Button
                    className="flex items-center gap-2 text-black text-sm bg-gray-200"
                    onClick={() => setIsAssetModalOpen(true)}
                  >
                    <i className="fa-solid fa-screwdriver-wrench" />
                    <p>Add Asset(s)</p>
                  </Button>
                )}
                {!isEnvironmentModalOpen && (
                  <Button
                    className="flex items-center gap-2 text-black text-sm bg-gray-200"
                    onClick={() => setIsEnvironmentModalOpen(true)}
                  >
                    <i className="fa-solid fa-earth-americas" />
                    <p>Add Environment(s)</p>
                  </Button>
                )}
              </div>
            )}
            <Separator />
            <CustomAccordionTable
              count={form.watch('rootCauses')?.length || 0}
              title="ROOT CAUSES"
              icon="fa-solid fa-shoe-prints"
              ref={RootCauseAccordionRef}
              onAddClick={handleAddRootCauseRow}
            >
              <RootCause
                form={form}
                handleAddRow={handleAddRootCauseRow}
                onHeaderClick={() =>
                  RootCauseAccordionRef.current?.triggerClick()
                }
              />
            </CustomAccordionTable>
          </div>

          {/* Details Section */}
          <div className="w-full md:w-2/6">
            <Details form={form} />
          </div>
        </div>
      </form>
    </Form>
  )
}

// Export the HazardAndIncidentForm component
export default HazardAndIncidentForm
