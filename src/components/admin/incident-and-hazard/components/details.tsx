import { FC } from 'react'
import { UseFormReturn } from 'react-hook-form'
import {
  EDetailsStatus,
  IncidentAndHazardSchema,
} from '../schemas/IncidentAndHazardSchema'
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../../../ui/form'
import { Input } from '../../../ui/input'
import SearchableSelect from '../../../utils/searchableSelect'
import { Switch } from '../../../ui/switch'
import { Textarea } from '../../../ui/textarea'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../ui/dropdown-menu'
import { Badge } from '../../../ui/Badge'
import { useFindAllWorkersQuery } from '../../../../app/services/api'

interface DetailsProps {
  form: UseFormReturn<IncidentAndHazardSchema>
}

const Details: FC<DetailsProps> = ({ form }) => {
  // --- APIs
  const { currentData, isFetching } = useFindAllWorkersQuery(
    {
      page: 0,
      start: 0,
      rows: 100000000,
      search: '',
    },
    {
      refetchOnMountOrArgChange: true,
    }
  )

  const workerOptions = currentData?.response?.result?.map((worker) => ({
    ref: String(worker.user_id),
    label: worker.name,
  }))

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <FormField
        control={form.control}
        name="details.status"
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <div className="w-full">
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Badge
                      className={`bg-${field.value === EDetailsStatus.OPEN ? 'red-200' : 'green-200'}
                               text-${field.value === EDetailsStatus.OPEN ? 'red-600' : 'green-700'} 
                               hover:opacity-80 hover:bg-${field.value === EDetailsStatus.OPEN ? 'red-200' : 'green-200'}`}
                    >
                      <>{field.value}</>
                    </Badge>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="relative z-[9999] min-w-full px-4">
                    <DropdownMenuItem
                      className="cursor-pointer hover:bg-gray-200"
                      onClick={() => field.onChange(EDetailsStatus.OPEN)}
                    >
                      Open
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="cursor-pointer hover:bg-gray-200"
                      onClick={() => field.onChange(EDetailsStatus.CLOSED)}
                    >
                      Close
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="details.incidentTag"
        render={({ field }) => (
          <FormItem className="mt-2">
            <FormLabel className="text-base">Incident Tag</FormLabel>
            <FormControl>
              <Input placeholder="Incident Tag" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="details.reporter"
        render={({ field }) => (
          <FormItem className="mt-2">
            <FormLabel className="text-base">Reporter</FormLabel>
            <FormControl>
              <SearchableSelect
                positionsRefetch={() => ({})}
                isLoading={isFetching}
                placeholder="Reporter"
                options={workerOptions || []}
                {...field}
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="details.leadInvestigator"
        render={({ field }) => (
          <FormItem className="mt-2">
            <FormLabel className="text-base">Lead Investigator</FormLabel>
            <FormControl>
              <SearchableSelect
                positionsRefetch={() => ({})}
                isLoading={isFetching}
                placeholder="Lead Investigator"
                options={workerOptions || []}
                {...field}
              />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="details.vehicleIncident"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 mt-2">
            <div className="space-y-0.5">
              <FormLabel className="text-base">Vehicle Incident</FormLabel>
            </div>
            <FormControl>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="details.adminNotes"
        render={({ field }) => (
          <FormItem className="mt-2">
            <FormLabel className="text-base">Admin Notes</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Admin Notes"
                className="resize-none"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}

export default Details
