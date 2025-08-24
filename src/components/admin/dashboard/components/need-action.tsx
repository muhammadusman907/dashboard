import { AlertCircle } from 'lucide-react'
import { Separator } from '../../../ui/separator'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '../../../../app/hooks'
import { RootState } from '../../../../app/store'
import { useEffect, useState } from 'react'
import { getHiddenActions, hideAction } from './need-action-storage'
import ConfirmationModal from './confirmation-modal'

interface NeedActionProps {
  totalSeatsAvailable: number
  expiredCertificateCount: number
  pendingCount: number
  inProgressCount: number
}

interface ActionItem {
  id: number
  text: string
  route: string
}

const NeedAction = ({
  totalSeatsAvailable,
  expiredCertificateCount,
  pendingCount,
  inProgressCount,
}: NeedActionProps) => {
  const navigate = useNavigate()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedActionId, setSelectedActionId] = useState<number | null>(null)
  const [hiddenActionIds, setHiddenActionIds] = useState<number[]>([])

  // Get current user ID from Redux store
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const userId = loginValue?.id

  // Calculate total incomplete trainings
  const incompleteTrainings = pendingCount + inProgressCount

  // Create action items with dynamic data

  const allActionItems: ActionItem[] = []

  if (totalSeatsAvailable > 0) {
    allActionItems.push({
      id: 1,
      text: `${totalSeatsAvailable} Seats Available - Click Here to Assign`,
      route: '/admin/courses',
    })
  }

  if (expiredCertificateCount > 0) {
    allActionItems.push({
      id: 2,
      text: `${expiredCertificateCount} Certificate${expiredCertificateCount !== 1 ? 's' : ''} Expired - Click Here to Renew`,
      route: '/admin/certificates?status_type=expired',
    })
  }

  if (incompleteTrainings > 0) {
    allActionItems.push({
      id: 3,
      text: `${incompleteTrainings} Training${incompleteTrainings !== 1 ? 's' : ''} Incomplete - Click Here to Resume`,
      route:
        "/admin/my-training?status_type_1='pending'&status_type_2='in_progress'",
    })
  }

  const handleNavigate = (route: string) => {
    navigate(route)
  }

  // Filter out hidden actions
  const visibleActionItems = allActionItems.filter(
    (item) => !hiddenActionIds.includes(item.id)
  )

  // Load hidden actions from localStorage on component mount
  useEffect(() => {
    if (userId) {
      const hiddenActions = getHiddenActions(userId)
      setHiddenActionIds(hiddenActions)
    }
  }, [userId])

  const openConfirmationModal = (actionId: number, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent navigation
    setSelectedActionId(actionId)
    setIsModalOpen(true)
  }

  const handleConfirmHide = () => {
    if (selectedActionId !== null && userId) {
      // Update localStorage
      hideAction(selectedActionId, userId)

      // Update local state
      setHiddenActionIds((prev: number[]) => [...prev, selectedActionId])

      // Close modal
      setIsModalOpen(false)
      setSelectedActionId(null)
    }
  }

  return (
    <div className="px-4 py-3 border-b border-gray-200">
      <div className="flex items-center mb-2">
        <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center mr-3">
          <AlertCircle className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-lg font-bold">Need Action!</h2>
      </div>
      <Separator className="border mb-2" />

      <div className="space-y-1" data-tour="need-action">
        {visibleActionItems.length > 0 ? (
          visibleActionItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-red-50 p-1 rounded-md border-l-4 border-red-500 cursor-pointer hover:bg-red-100 transition-colors"
              onClick={() => handleNavigate(item.route)}
            >
              <div className="flex items-center">
                <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center mr-3">
                  <AlertCircle className="h-4 w-4 text-white" />
                </div>
                <span className="text-xs md:text-sm">{item.text}</span>
              </div>
              <button
                className="text-red-500 hover:text-red-700"
                onClick={(e) => openConfirmationModal(item.id, e)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-2 text-gray-500">
            No actions needed at this time
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmHide}
      />
    </div>
  )
}

export default NeedAction
