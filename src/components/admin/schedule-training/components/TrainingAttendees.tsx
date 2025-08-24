// This component handles the display and management of training attendees.
// It includes functionality for selecting workers, displaying their information,
// and managing the list of attendees for a training session.

import { FC, useEffect, useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { ScheduleTrainingFormValues } from '../schemas/ScheduleTrainingSchema'
import Modal from '../../../common/modals/modal'
import { useLazyFindAllWorkersQuery } from '../../../../app/services/api'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../ui/table'
import { Input } from '../../../ui/input'

// Props interface for the TrainingAttendees component
interface TrainingAttendeesProps {
  form: UseFormReturn<ScheduleTrainingFormValues>
  closeWorker: () => void
  isModalOpen: boolean
}

// Main TrainingAttendees component
const TrainingAttendees: FC<TrainingAttendeesProps> = ({
  form,
  closeWorker,
  isModalOpen,
}) => {
  // Watch for changes in the certificate type
  const certificateType = form.watch('details.certificateType')

  // State to keep track of selected attendees
  const [selectedAttendees, setSelectedAttendees] = useState<number[]>([])

  // API hook for fetching workers
  const [findAllWorkers, { data: workers, isFetching, isError }] =
    useLazyFindAllWorkersQuery()

  // Effect to fetch workers when certificate type changes
  useEffect(() => {
    findAllWorkers({
      page: 0,
      start: 0,
      rows: 1000,
      search: '',
      certificateTypeId: Number(form.getValues('details.certificateType.ref')),
    })
  }, [certificateType])

  // Effect to update selectedAttendees when form values change
  useEffect(() => {
    setSelectedAttendees(form.getValues('attendees') || [])
  }, [form.getValues('attendees')])

  // Handler for selecting/deselecting a worker
  const handleSelectWorker = (workerId: number) => {
    const updatedAttendees = selectedAttendees.includes(workerId)
      ? selectedAttendees.filter((id) => id !== workerId)
      : [...selectedAttendees, workerId]

    setSelectedAttendees(updatedAttendees)
    form.setValue('attendees', updatedAttendees)
  }

  // Handler for selecting/deselecting all workers
  const handleSelectAllWorkers = () => {
    if (workers?.response) {
      const allWorkerIds = workers.response?.result?.map(
        (worker) => worker.user_id
      )
      if (selectedAttendees.length === allWorkerIds.length) {
        setSelectedAttendees([])
        form.setValue('attendees', [])
      } else {
        setSelectedAttendees(allWorkerIds)
        form.setValue('attendees', allWorkerIds)
      }
    }
  }

  // Render the component
  return (
    <div className="bg-white p-4 rounded-lg shadow">
      {/* Modal for selecting workers */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          closeWorker()
        }}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Input
                  type="checkbox"
                  checked={
                    workers?.response &&
                    selectedAttendees.length ===
                      workers?.response?.result.length
                  }
                  onChange={handleSelectAllWorkers}
                />
              </TableHead>
              <TableHead>Worker</TableHead>
              <TableHead>Location / Division</TableHead>
              <TableHead>Certificate Status</TableHead>
              <TableHead>Invitation Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {workers?.response?.result?.map((worker) => (
              <TableRow key={worker.user_id}>
                <TableCell>
                  <Input
                    type="checkbox"
                    checked={selectedAttendees.includes(worker.user_id)}
                    onChange={() => handleSelectWorker(worker.user_id)}
                  />
                </TableCell>
                <TableCell>
                  <p>{worker.name}</p>
                  <p className="text-gray-500 text-sm">{worker.supervisor}</p>
                </TableCell>
                <TableCell>{worker.location}</TableCell>
                <TableCell>{worker.certificateStatus}</TableCell>
                <TableCell></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Modal>
      {/* Display loading message or worker data */}
      {isFetching ? (
        <p>Loading workers...</p>
      ) : (
        <>
          {!isError &&
          workers?.response &&
          workers?.response?.result.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Worker</TableHead>
                  <TableHead>Location / Division</TableHead>
                  <TableHead>Certificate Status</TableHead>
                  <TableHead>Invitation Status</TableHead>
                  <TableHead>Remove</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workers.response?.result
                  .filter((worker) =>
                    selectedAttendees.includes(worker.user_id)
                  )
                  .map((worker) => (
                    <TableRow key={worker.user_id}>
                      <TableCell>
                        <p>{worker.name}</p>
                        <p className="text-gray-500 text-sm">
                          {worker.supervisor}
                        </p>
                      </TableCell>
                      <TableCell>{worker.location}</TableCell>
                      <TableCell>{worker.certificateStatus}</TableCell>
                      <TableCell></TableCell>
                      <TableCell>
                        <i
                          className="fa-solid fa-trash-can text-red-500 cursor-pointer"
                          onClick={() => handleSelectWorker(worker.user_id)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          ) : (
            <div>No data</div>
          )}
        </>
      )}
    </div>
  )
}

export default TrainingAttendees
