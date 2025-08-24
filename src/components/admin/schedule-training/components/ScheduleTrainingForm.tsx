// Import necessary dependencies and components
import { FC, useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '../../../ui/button'
import { Form } from '../../../ui/form'
import {
  scheduleTrainingSchema,
  ScheduleTrainingFormValues,
} from '../schemas/ScheduleTrainingSchema'
import CustomAccordion from '../../../ui/CustomAccordion'
import SessionSchedule from './SessionSchedule'
import TrainingSummary from './TrainingSummary'
import TrainingAttendees from './TrainingAttendees'

// Define the ScheduleTraining component
const ScheduleTrainingForm: FC = () => {
  // State to control the visibility of the modal
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  // Initialize the form using react-hook-form
  const form = useForm<ScheduleTrainingFormValues>({
    resolver: zodResolver(scheduleTrainingSchema),
    defaultValues: {
      sessions: [
        {
          title: '',
          startDateTime: new Date(),
          endDateTime: new Date(),
          notes: '',
        },
      ],
    },
  })

  // Set up field array for managing multiple sessions
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'sessions',
  })

  // Function to handle form submission
  async function onSubmit(data: ScheduleTrainingFormValues) {
    try {
      // Your submission logic here
      console.log(data)
    } catch (error) {
      console.error('Error submitting form:', error)
    }
  }

  // Function to close the worker modal
  const closeWorker = () => {
    setIsModalOpen(false)
  }

  // Render the component
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="flex flex-col w-full">
          <div className="flex justify-end mt-4 mr-4">
            <Button className="w-max text-black">Submit</Button>
          </div>
          <div className="flex flex-col md:flex-row gap-6 p-4 h-full">
            <div className="w-full space-y-6">
              <div className="accordion-container">
                {/* Session Schedule Accordion */}
                <CustomAccordion
                  title="SESSION SCHEDULE"
                  header={
                    <Button
                      size="sm"
                      type="button"
                      variant="default"
                      className="flex gap-2 text-black mr-4"
                      onClick={() =>
                        append({
                          title: '',
                          startDateTime: new Date(),
                          endDateTime: new Date(),
                          notes: '',
                        })
                      }
                    >
                      <i className="fa-regular fa-square-plus" />
                      <p>Add Session</p>
                    </Button>
                  }
                >
                  <SessionSchedule
                    fields={fields}
                    form={form}
                    remove={remove}
                  />
                </CustomAccordion>
                {/* Attendees Accordion */}
                <CustomAccordion
                  title="ATTENDEES"
                  header={
                    <Button
                      size="sm"
                      type="button"
                      variant="default"
                      className="flex gap-2 text-black mr-4"
                      onClick={() => setIsModalOpen(true)}
                    >
                      <i className="fa-regular fa-square-plus" />
                      <p>Add Workers</p>
                    </Button>
                  }
                >
                  <TrainingAttendees
                    form={form}
                    closeWorker={closeWorker}
                    isModalOpen={isModalOpen}
                  />
                </CustomAccordion>
              </div>
            </div>
            {/* Training Summary Section */}
            <div className="w-full md:w-2/4">
              <TrainingSummary form={form} />
            </div>
          </div>
        </div>
      </form>
    </Form>
  )
}

// Export the ScheduleTraining component
export default ScheduleTrainingForm
