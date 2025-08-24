import { useToast } from '../../ui/use-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../ui/dialog'
import { Button } from '../../ui/button'
import {
  useAddUserModuleMutation,
  useLazyUserModulesQuery,
} from '../../../app/services/api'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
import { useDispatch } from 'react-redux'
import { setAdminModules } from '../../../app/reducers/modules'
import { useEffect } from 'react'

interface EnableModalInterface {
  isModal: boolean
  refetch?: () => void
  setEnableModal: (data: any) => unknown
  title: string | null
  data?: any | null
  type: string
}

export function EnableModal(props: EnableModalInterface) {
  const { toast } = useToast()
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  const dispatch = useDispatch()

  const [trigger, { data, isLoading: lazyLoading }]: any =
    useLazyUserModulesQuery()
  const [addUserModule, { isLoading }] = useAddUserModuleMutation()

  const onClose = () => {
    if (!isLoading && !lazyLoading)
      props?.setEnableModal({
        title: null,
        isModal: false,
        data: null,
      })
  }
  const onSubmit = async () => {
    try {
      const filter = {
        user_id: loginValue?.id?.toString(),
        created_by: loginValue?.created_by?.toString(),
        role: 'customer',
      }
      const resp = await addUserModule({
        module_id: props?.data?.module_id,
        user_id: Number(loginValue?.id),
      }).unwrap()
      await trigger(new URLSearchParams(filter).toString())
      dispatch(setAdminModules(data))
      onClose()
      toast({
        variant: 'success',
        title: 'Module Enabled Successfully ',
      })

      console.log('i am submitting form', filter, resp.response)
    } catch (e: any) {
      console.log({ e })
      toast({
        variant: 'destructive',
        title: e?.message ?? 'Something went wrong!',
      })
    }
  }
  useEffect(() => {
    if (data) {
      dispatch(setAdminModules(data))
    }
  }, [data])
  console.log(props)
  return (
    <Dialog open={props?.isModal} onOpenChange={onClose}>
      <DialogContent className="h-fit max-h-screen   max-w-xl md:max-w-[500px] overflow-y-hidden scroll-hide py-4 px-6 z-[10000000000]">
        <DialogHeader>
          <DialogTitle>Enable {props?.data?.name} module?</DialogTitle>
        </DialogHeader>
        <DialogDescription>
          After Enabling the module will show to worker dashboard.
        </DialogDescription>
        <DialogFooter className="sm:justify-end">
          <Button
            disabled={isLoading || lazyLoading}
            onClick={onClose}
            type="button"
            className=" bg-red-400 text-black"
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={onSubmit}
            disabled={isLoading || lazyLoading}
            className=" text-black capitalize"
          >
            {(isLoading || lazyLoading) && (
              <i className="fa-solid fa-circle-notch fa-spin text-base"></i>
            )}
            {props?.type}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
