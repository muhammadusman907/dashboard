// Import necessary dependencies and components
import { FC } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { ScheduleTrainingFormValues } from '../schemas/ScheduleTrainingSchema'
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../../../ui/form'
import { Input } from '../../../ui/input'
import { Label } from '../../../ui/label'
import { Separator } from '../../../ui/separator'
import SearchableSelect from '../../../utils/searchableSelect'
import { useGetAllCertificateTypesQuery } from '../../../../app/services/certificates'
import { useFindAllCoursesForScheduleTrainingQuery } from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import { RootState } from '../../../../app/store'
import { Badge } from '../../../ui/Badge'

// Define props interface for TrainingSummary component
interface TrainingSummaryProps {
  form: UseFormReturn<ScheduleTrainingFormValues>
}

// TrainingSummary component
const TrainingSummary: FC<TrainingSummaryProps> = ({ form }) => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  // Fetch certificate types using the query hook
  const { data: certificateTypes } = useGetAllCertificateTypesQuery()
  const { data: courseOptions } = useFindAllCoursesForScheduleTrainingQuery(
    {
      user_id: Number(loginValue.id),
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  // Transform certificate types data into options for SearchableSelect
  const certificateTypeOptions =
    certificateTypes?.response.map((type) => ({
      label: type.name,
      ref: type.id.toString(),
    })) || []

  // Render the component
  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <h2 className="text-lg mb-4">Summary</h2>
      <Separator className="border mb-4" />

      <div className="flex flex-col gap-2 mb-2">
        <Label>Status:</Label>
        <Badge className="w-max p-2 bg-red-500">MISSING</Badge>
      </div>

      {/* Certificate Type SearchableSelect */}

      <SearchableSelect
        positionsRefetch={() => ({})}
        name="details.certificateType"
        options={certificateTypeOptions}
        label="Certificate Type"
      />

      <SearchableSelect
        positionsRefetch={() => ({})}
        name="details.courses"
        options={courseOptions?.response || []}
        label="Courses"
        // multiSelect // Enables multi-select behavior
      />

      {/* Provider input field */}
      <FormField
        control={form.control}
        name="details.provider"
        render={({ field }) => (
          <FormItem className="mt-4">
            <FormLabel className="text-base">Provider</FormLabel>
            <FormControl>
              <Input placeholder="Provider" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Instructor input field */}
      <FormField
        control={form.control}
        name="details.instructor"
        render={({ field }) => (
          <FormItem className="mt-4">
            <FormLabel className="text-base">Instructor</FormLabel>
            <FormControl>
              <Input placeholder="Instructor" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Endorsement input field */}
      <FormField
        control={form.control}
        name="details.endorsement"
        render={({ field }) => (
          <FormItem className="mt-4">
            <FormLabel className="text-base">Endorsement</FormLabel>
            <FormControl>
              <Input placeholder="Endorsement" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Cost input field */}
      <FormField
        control={form.control}
        name="details.cost"
        render={({ field }) => (
          <FormItem className="mt-4">
            <FormLabel className="text-base">Cost</FormLabel>
            <FormControl>
              <Input type="number" placeholder="Cost" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Notes input field */}
      <FormField
        control={form.control}
        name="details.notes"
        render={({ field }) => (
          <FormItem className="mt-4">
            <FormLabel className="text-base">Notes</FormLabel>
            <FormControl>
              <Input placeholder="Notes" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default TrainingSummary
