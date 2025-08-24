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
import {
  useCreateDivisionMutation,
  useGetDivisionQuery,
  useUpdateDivisionMutation,
} from '../../../../../app/services/location-and-division'
import { useStateContext } from '../state-management/add-type-location'
import { useAppSelector } from '../../../../../app/hooks'
import { RootState } from '../../../../../app/store'
import { useEffect, useState } from 'react'
const emergencyContactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
})
interface AddDivisionModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  id?: number
}
const AddDivisionModal: React.FC<AddDivisionModalProps> = ({
  isOpen,
  setIsOpen,
  id,
}: AddDivisionModalProps) => {
  const [createDivision] = useCreateDivisionMutation()
  const [updateDivision] = useUpdateDivisionMutation()

  const [loading, setLoading] = useState(false)

  const { currentData, refetch } = useGetDivisionQuery(id || 0)
  const modalForm = useForm<z.infer<typeof emergencyContactSchema>>({
    resolver: zodResolver(emergencyContactSchema),
    defaultValues: {
      name: currentData?.response?.name || '',
    },
  })

  useEffect(() => {
    if (currentData) {
      modalForm.reset({
        name: currentData?.response?.name,
      })
    }
  }, [currentData, modalForm.reset])

  const { fetchState } = useStateContext()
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
    setLoading(true)
    const payload = {
      name: value.name,
      type: 'division',
      createdBy: leader_id,
    }
    try {
      if (!id) {
        await createDivision(payload).unwrap()
      } else {
        await updateDivision({ id: id || 0, payload }).unwrap()
        refetch()
      }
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
    } finally {
      setLoading(false)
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
              <Button type="submit" className="text-black" disabled={loading}>
                {id ? 'Update' : 'Add'}
              </Button>
              <Button
                variant="outline"
                className="hover:text-black"
                onClick={() => setIsOpen(false)}
              >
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
