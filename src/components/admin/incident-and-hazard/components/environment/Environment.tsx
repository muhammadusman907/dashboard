import { FC } from 'react'
import { Button } from '../../../../ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../../ui/table'
import { FormControl, FormField, FormItem } from '../../../../ui/form'
import { Switch } from '../../../../ui/switch'
import { UseFormReturn } from 'react-hook-form'
import {
  IncidentAndHazardSchema,
  EEnvironment,
} from '../../schemas/IncidentAndHazardSchema'
import SearchableSelect from '../../../../utils/searchableSelect'

interface EnvironmentProps {
  onHeaderClick?: () => void
  form: UseFormReturn<IncidentAndHazardSchema>
  handleAddRow: () => void
}

const environmentOptions = [
  { ref: EEnvironment.LIQUID_SPILL_LEAK, label: 'Liquid Spill / Leak' },
  { ref: EEnvironment.FIRE_EXPLOSION, label: 'Fire / Explosion' },
  { ref: EEnvironment.GAS_RELEASE_LEAK, label: 'Gas Release / Leak' },
  { ref: EEnvironment.FUEL_MIX, label: 'Fuel Mix' },
]

const Environment: FC<EnvironmentProps> = ({
  form,
  onHeaderClick,
  handleAddRow,
}) => {
  const handleRemove = (index: number) => {
    const current = form.getValues('environments')
    const updated = current.filter((_, i) => i !== index)
    form.setValue('environments', updated)
  }

  return (
    <div className="rounded-t-lg overflow-y-auto">
      <Table>
        <TableHeader onClick={onHeaderClick}>
          <TableRow className="bg-white hover:bg-white h-[5rem]">
            <TableHead>
              <div className="flex items-center gap-2 text-black font-normal text-base">
                <i className="fa-solid fa-earth-americas" />
                <p>ENVIRONMENT</p>
              </div>
            </TableHead>
            <TableHead className="text-center text-black font-normal text-base">
              REPORTABLE
            </TableHead>
            <TableHead className="text-center text-black font-normal text-base">
              <div className="flex justify-end w-full">
                <i
                  className="fa-solid fa-plus text-black h-[40px] w-[40px] rounded-lg bg-yellow-300 py-3 m-0"
                  onClick={handleAddRow}
                />
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {form.watch('environments')?.map((_, index) => (
            <TableRow key={index} className="bg-white hover:bg-white">
              <TableCell className="text-center w-[200px]">
                <SearchableSelect
                  positionsRefetch={() => ({})}
                  name={`environments.${index}.environment`}
                  options={environmentOptions}
                />
              </TableCell>
              <TableCell className="text-center">
                <FormField
                  control={form.control}
                  name={`environments.${index}.reportable`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </TableCell>
              <TableCell className="text-center flex justify-end">
                <Button variant="ghost" onClick={() => handleRemove(index)}>
                  <i className="fa-solid fa-trash-can text-red-500 text-xl" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default Environment
