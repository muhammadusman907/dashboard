import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../../../ui/dialog'
import { Switch } from '../../../../ui/switch'
import { Button } from '../../../../ui/button'
import { useAppSelector } from '../../../../../app/hooks'
import { RootState } from '../../../../../app/store'
import {
  useEnableLocationSignupsMutation,
  useGetEnableLocationselfSignupsQuery,
  useModifyLocationSignupsMutation,
} from '../../../../../app/services/self-signups'
import { toast } from '../../../../ui/use-toast'
const { VITE_EHS_URL } = import.meta.env
const CustomSignupModal = ({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}) => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const [enabled, setEnabled] = useState(false)

  const { currentData: existingLocationDetails, refetch }: any =
    useGetEnableLocationselfSignupsQuery(
      {
        admin_id: loginValue?.id,
      },
      {
        refetchOnMountOrArgChange: true,
      }
    )

  console.log({ existingLocationDetails })

  const [enableLocationSignups, { isLoading }] =
    useEnableLocationSignupsMutation()
  const [modifyLocationsSignups, { isLoading: modifyLoading }] =
    useModifyLocationSignupsMutation()

  useEffect(() => {
    setEnabled(existingLocationDetails?.response[0]?.location)
  }, [existingLocationDetails])

  const enableLocation = async () => {
    try {
      if (existingLocationDetails?.response?.length > 0) {
        // Modify the existing location
        const modifyLocation = await modifyLocationsSignups({
          id: existingLocationDetails?.response[0].id,
          location: enabled,
        })
        console.log('modifyLocation', modifyLocation)
        toast({
          variant: 'success',
          title: 'Location updated successfully',
        })
      } else {
        // Enable a new location
        const addLocation = await enableLocationSignups({
          admin_id: loginValue?.id,
          location: enabled,
        })
        console.log('addLocation', addLocation)
        toast({
          variant: 'success',
          title: 'Location added successfully',
        })
      }

      refetch()
    } catch (error) {
      console.error(error)
      toast({
        variant: 'destructive',
        title: 'Failed to update location!',
      })
    } finally {
      setIsOpen(false)
    }
  }

  const copyFormLink = () => {
    navigator.clipboard.writeText(`${VITE_EHS_URL}anonymous/${loginValue.id}`)
    toast({
      title: 'Link copied to clipboard',
      variant: 'success',
    })
  }
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-lg z-[999999999999999999999999999]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <img src="/logo.svg" alt="Icon" className="w-6 h-6" />
            <span>Custom Signup Page</span>
          </DialogTitle>
          <DialogDescription>
            Here you can find the links and settings for your custom signup
            pages.
          </DialogDescription>
        </DialogHeader>
        {/* New Worker Signup Page */}
        <div className="flex items-center justify-between border border-dashed border-gray-400 rounded-lg p-3 mb-4">
          <div>
            <p className="text-sm font-medium">New Worker Signup Page:</p>
          </div>
          <div className="flex items-center space-x-3">
            <a
              className="text-yellow-500 hover:underline font-semibold"
              href={`${VITE_EHS_URL}anonymous/${loginValue.id}`}
              target="blank"
            >
              View Page
            </a>
            <Button
              variant="link"
              className="text-yellow-500"
              onClick={copyFormLink}
            >
              Copy Link
            </Button>
            {/* <Button
              variant="outline"
              className="hover:text-black-400 hover:bg-gray-200"
            >
              Customize
            </Button> */}
          </div>
        </div>
        {/* Enable Location Selection */}
        <div className="flex justify-between items-center border-b-2 pb-3">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">
              Enable Location Selection:
            </span>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="secondary"
            className="text-black"
            onClick={() => setIsOpen(false)}
            disabled={isLoading || modifyLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={enableLocation}
            className="text-black"
            disabled={isLoading || modifyLoading}
          >
            {isLoading || modifyLoading ? 'Loading...' : 'Submit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
export default CustomSignupModal
