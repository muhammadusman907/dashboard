// import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../../../ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../../../ui/form'
import { Input } from '../../../../ui/input'
import { Button } from '../../../../ui/button'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useCreateDivisionMutation } from '../../../../../app/services/location-and-division'
import { useStateContext } from '../state-management/add-type-location'
import { useAppSelector } from '../../../../../app/hooks'
import { RootState } from '../../../../../app/store'
const emergencyContactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
})
interface AddDivisionModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}
const AddDivisionModal: React.FC<AddDivisionModalProps> = ({
  isOpen,
  setIsOpen,
}: AddDivisionModalProps) => {
  const modalForm = useForm<z.infer<typeof emergencyContactSchema>>({
    resolver: zodResolver(emergencyContactSchema),
    defaultValues: {
      name: '',
    },
  })
  const [createDivision] = useCreateDivisionMutation()

  const { fetchState } = useStateContext()
  // const {refetch} = useGetLocationsQuery() ;
  // console.log(createDivision)
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  let leader_id: number = 0
  if (window.location.pathname.includes('admin')) {
    leader_id = loginValue.id
  }
  const onModalSubmit = async (
    value: z.infer<typeof emergencyContactSchema>
  ) => {
    const payload = {
      name: value.name,
      type: 'division',
      createdBy: leader_id,
    }
    try {
      const result = await createDivision(payload).unwrap()
      console.log('Division created successfully:', result)
      setIsOpen(false)
      fetchState.refetch()
      modalForm.reset()
    } catch (error: any) {
      console.error('Failed to create division:', error)
      if (error?.data?.message) {
        console.log(`Error: ${error.data.message}`)
      } else {
        console.log('An unexpected error occurred. Please try again.')
      }
    }
  }
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild></DialogTrigger>
      <DialogContent className={`max-w-md ${isOpen ? 'z-[9999999999]' : ''}`}>
        <DialogHeader>
          <DialogTitle>Add Division</DialogTitle>
        </DialogHeader>

        <Form {...modalForm}>
          <form
            onSubmit={modalForm.handleSubmit(onModalSubmit)}
            className="space-y-4"
          >
            <FormField
              control={modalForm.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Division Name:</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="division" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="submit" className="text-black">
                Add
              </Button>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default AddDivisionModal
