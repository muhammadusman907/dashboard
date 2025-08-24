import { useForm, useFieldArray, SubmitHandler } from 'react-hook-form'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../../../ui/table'
import { Input } from '../../../../../ui/input'
import { Button } from '../../../../../ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../../../../../ui/dialog'
// import { Loader2 } from 'lucide-react';
import { CsvWorker, WorkerImportModalProps } from '../../../../../../app/types'
import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'

export const WorkerImportModal = ({
  isOpen,
  onClose,
  workers,
  onSubmit,
}: WorkerImportModalProps) => {
  const { control, handleSubmit, register, reset } = useForm<{
    workers: CsvWorker[]
  }>({
    defaultValues: { workers },
  })
  const [loading, setLoading] = useState(false)

  const { fields, replace } = useFieldArray({
    control,
    name: 'workers',
  })

  const handleFormSubmit: SubmitHandler<{ workers: CsvWorker[] }> = async (
    data
  ) => {
    try {
      setLoading(true)
      await onSubmit(data) // Assuming `onSubmit` is an async function
      setLoading(false)
    } catch (error) {
      console.error('Submission error:', error)
    }
  }
  useEffect(() => {
    if (workers?.length && JSON.stringify(workers) !== JSON.stringify(fields)) {
      replace(workers)
    }
  }, [workers, replace, reset])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto z-50">
        <DialogHeader>
          <DialogTitle>Review & Edit Imported Employee</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <Table>
            <TableHeader className="bg-gray-200">
              <TableRow>
                <TableHead>First Name</TableHead>
                <TableHead>Last Name</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Email</TableHead>
                {/* <TableHead>Position</TableHead> */}
                <TableHead>Phone</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.map((worker, index) => (
                <TableRow key={worker.id}>
                  <TableCell>
                    <Input {...register(`workers.${index}.firstName`)} />
                  </TableCell>
                  <TableCell>
                    <Input {...register(`workers.${index}.lastName`)} />
                  </TableCell>
                  <TableCell>
                    <Input {...register(`workers.${index}.userName`)} />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="email"
                      {...register(`workers.${index}.email`)}
                    />
                  </TableCell>
                  <TableCell>
                    <Input {...register(`workers.${index}.phone`)} />
                  </TableCell>
                  <TableCell>
                    {/* <Input {...register(`workers.${index}.position`)} /> */}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-end gap-4 mt-4 ">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="hover:text-black text-black"
            >
              Cancel
            </Button>
            <Button type="submit" className="text-black" disabled={loading}>
              {loading ? (
                <Loader2 className="animate-spin w-5 h-5 mr-2" />
              ) : null}
              Save{' '}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default WorkerImportModal
