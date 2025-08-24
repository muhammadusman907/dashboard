import React from 'react'
import { Button } from '../../ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../ui/alert-dialog'
import { EActionPageRoutes } from '../../../app/types'
interface CertificateActionsProps {
  action: EActionPageRoutes | undefined
  status: string
  isSubmitting: boolean
  isDeleting: boolean
  handleDelete: () => void
}

export const CertificateActions: React.FC<CertificateActionsProps> = ({
  action,
  status,
  isSubmitting,
  isDeleting,
  handleDelete,
}) => {
  return (
    <div className="flex gap-2">
      <AlertDialog>
        {action === EActionPageRoutes.VIEW && (
          <>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="text-red-500 hover:text-red-500 px-2 text-[1rem] border-none hover:bg-gray-200"
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </AlertDialogTrigger>

            {(status === 'PENDING' || status === 'MISSING') && (
              <Button
                type="submit"
                disabled={isSubmitting}
                variant="outline"
                className="text-black hover:text-black px-2 text-[1rem]"
              >
                {isSubmitting ? 'Updating...' : 'Update'}
              </Button>
            )}
          </>
        )}
        <AlertDialogContent className="max-w-md z-[9999999999999999999999]">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              certificate.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="hover:text-black">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction className="text-black" onClick={handleDelete}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
