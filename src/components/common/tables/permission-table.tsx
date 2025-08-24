import { FC, useEffect, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../ui/table'
import { Checkbox } from '../../ui/checkbox'
import Modal from '../modals/modal'
import PermissionModalCard, {
  PermissionModalProps,
} from '../modals/permission-modal-card'
import { useOnlineTrainingStateContext } from '../../admin/online-training/components/state-management/online-training-state-context'

type PermissionTableProps = {
  pageName: string
}

const PermissionTable: FC<PermissionTableProps> = (props) => {
  const { setOnlineTrainingProviderState } = useOnlineTrainingStateContext()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalProps, setModalProps] = useState<PermissionModalProps>({
    type: '',
    title: '',
    description: '',
    view: '',
  })
  const closeModal = () => setIsModalOpen(false)

  const handleModalOpen = (data: PermissionModalProps) => {
    setModalProps(data)
    setIsModalOpen(true)
  }

  useEffect(() => {
    if (props.pageName) {
      setOnlineTrainingProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName])

  return (
    <>
      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <PermissionModalCard modalProps={modalProps} />
      </Modal>
      <Table className="w-full overflow-x-scroll ">
        <TableHeader className="text-center">
          <TableRow className="text-center">
            <TableHead className="text-center">
              COMPONENT / PERMISSION
            </TableHead>
            <TableHead className="text-center">
              DEFAULT WORKER PERMISSION
            </TableHead>
            <TableHead className="text-center">
              DEFAULT ADMIN PERMISSION
            </TableHead>
            <TableHead className="text-center">CUSTOM PERMISSION</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-center">
          {/* All Row */}
          <TableRow className="text-center">
            <TableCell></TableCell>

            <TableCell>
              <div className="flex justify-center space-x-2">
                <div className="flex flex-col items-center ">
                  <label htmlFor="none-worker">NONE</label>
                  <Checkbox id="none-worker" />
                </div>
                <div className="flex flex-col items-center">
                  <label htmlFor="view-worker">VIEW</label>
                  <Checkbox id="view-worker" />
                </div>
                <div className="flex flex-col items-center">
                  <label htmlFor="insert-worker">INSERT</label>
                  <Checkbox id="insert-worker" />
                </div>
                <div className="flex flex-col items-center">
                  <label htmlFor="update-worker">UPDATE</label>
                  <Checkbox id="update-worker" />
                </div>
                <div className="flex flex-col items-center">
                  <label htmlFor="delete-worker">DELETE</label>
                  <Checkbox id="delete-worker" />
                </div>
              </div>
            </TableCell>

            <TableCell>
              <div className="flex justify-center space-x-2">
                <div className="flex flex-col items-center ">
                  <label htmlFor="none-admin">NONE</label>
                  <Checkbox id="none-admin" />
                </div>
                <div className="flex flex-col items-center">
                  <label htmlFor="view-admin">VIEW</label>
                  <Checkbox id="view-admin" />
                </div>
                <div className="flex flex-col items-center">
                  <label htmlFor="insert-admin">INSERT</label>
                  <Checkbox id="insert-admin" />
                </div>
                <div className="flex flex-col items-center">
                  <label htmlFor="update-admin">UPDATE</label>
                  <Checkbox id="update-admin" />
                </div>
                <div className="flex flex-col items-center">
                  <label htmlFor="delete-admin">DELETE</label>
                  <Checkbox id="delete-admin" />
                </div>
              </div>
            </TableCell>

            <TableCell>Edit</TableCell>
          </TableRow>
          {/* Component Row */}
          <TableRow>
            <TableCell>
              My Online Courses
              <i
                className="fa-solid fa-circle-exclamation px-2 cursor-pointer"
                onClick={() =>
                  handleModalOpen({
                    type: 'Worker Permission',
                    title: 'My Online Courses',
                    description: `Lists all online training courses assigned to the current user's position. Links to lessons and quizzes that allow the user to satisfy their training requirements. Allows users to print cards or certificates verifying compliance.`,
                    view: 'Allows workers to view and complete assigned Online Courses',
                  })
                }
              />
            </TableCell>
            <TableCell>
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
            </TableCell>

            <TableCell>
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
            </TableCell>

            <TableCell>Edit</TableCell>
          </TableRow>
          {/* Component Row */}
          <TableRow>
            <TableCell>
              Administer Courses
              <i className="fa-solid fa-circle-exclamation px-2 cursor-pointer" />
            </TableCell>
            <TableCell>
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
            </TableCell>

            <TableCell>
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
              <Checkbox className="mx-4" />
            </TableCell>

            <TableCell>Edit</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </>
  )
}

export default PermissionTable
