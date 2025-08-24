import React, { useState } from 'react'
import { Button } from '../../ui/button'
import { IErrorResponse, IFetchError } from '../../../app/types'
import { useApproveRequestMutation } from '../../../app/services/certificates'
import { RootState } from '../../../app/store'
import { errorMessageHandling } from '../../utils/helper'
import { toast } from '../../ui/use-toast'
import { useAppSelector } from '../../../app/hooks'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../ui/dialog'
import { Input } from '../../ui/input'

export const CertificateActions = ({
  status,
  certificateId,
  refetch,
}: {
  status: string
  certificateId: number
  refetch: () => void
}) => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const [loadingAction, setLoadingAction] = useState<string | null>(null)
  const [reason, setReason] = useState<string>('') // For storing the reject reason
  const [showRejectModal, setShowRejectModal] = useState<boolean>(false) // For toggling the modal
  const [errorMessage, setErrorMessage] = useState<string>('') // Error message state

  const [approveRequestMutation] = useApproveRequestMutation()

  const handleAction = async (
    certificateId: number,
    event: React.MouseEvent,
    action: string,
    reason?: string
  ) => {
    event.preventDefault()
    setLoadingAction(action)
    try {
      await approveRequestMutation({
        certificateId,
        approverId: Number(loginValue?.id),
        approvalDate: new Date(),
        action,
        reason_for_rejection: reason,
      })
      toast({
        variant: 'success',
        title: 'Certificate status updated successfully',
      })
      refetch()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: errorMessageHandling(error as IFetchError | IErrorResponse),
      })
      refetch()
    } finally {
      setLoadingAction(null) // Reset loading state
    }
  }

  const handleReject = async (e: React.MouseEvent) => {
    if (!reason.trim()) {
      toast({
        variant: 'destructive',
        title: 'Please provide a reason for rejection',
      })
      setErrorMessage('Please provide a reason for rejection')
      return
    }
    setShowRejectModal(false)
    await handleAction(certificateId, e, 'REJECTED', reason)
    setReason('') // Clear the reason field
  }

  return (
    <div className="flex gap-2">
      {/* Reject Button */}
      <Button
        variant="outline"
        className="text-rose-400 hover:text-rose-500 px-2 text-[1rem] border-none hover:bg-gray-200"
        disabled={
          loadingAction !== null ||
          status === 'APPROVED' ||
          status === 'REJECTED'
        }
        onClick={(e) => {
          e.preventDefault() // Prevent default action
          setShowRejectModal(true) // Open modal
        }}
      >
        {loadingAction === 'REJECTED' ? 'Rejecting...' : 'Reject'}
      </Button>

      {/* Approve Button */}
      <Button
        type="submit"
        disabled={
          loadingAction !== null ||
          status === 'APPROVED' ||
          status === 'REJECTED'
        }
        variant="outline"
        className="text-black hover:text-black px-2 text-[1rem]"
        onClick={(e) => {
          handleAction(certificateId, e, 'APPROVED')
        }}
      >
        {loadingAction === 'APPROVED' ? 'Approving...' : 'Approve'}
      </Button>

      {/* Reject Modal */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent className="z-[9999999999999]">
          <DialogHeader>
            <DialogTitle>Provide Reason for Rejection</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Input
              placeholder="Enter rejection reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
            <p className="text-red-500">
              {errorMessage && errorMessage.length > 0 ? errorMessage : ''}
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRejectModal(false)}
              disabled={loadingAction === 'REJECTED'}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={loadingAction === 'REJECTED'}
            >
              {loadingAction === 'REJECTED' ? 'Rejecting...' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
