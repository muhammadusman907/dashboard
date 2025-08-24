import type React from 'react'

interface ConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  message?: string
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  message = 'This action is not yet resolved. Are you sure you want to remove it from your list?',
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-md shadow-lg overflow-hidden max-w-md w-full">
        <div className="bg-blue-500 text-white py-2 px-4 font-medium">
          Confirmation
        </div>
        <div className="p-6 text-center">
          <p className="mb-6">{message}</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded-md transition-colors"
            >
              No
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-red-500 text-white hover:bg-red-600 rounded-md transition-colors"
            >
              Yes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConfirmationModal
