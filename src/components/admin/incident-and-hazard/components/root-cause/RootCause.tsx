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
import { UseFormReturn } from 'react-hook-form'
import { IncidentAndHazardSchema } from '../../schemas/IncidentAndHazardSchema'
import SearchableSelect from '../../../../utils/searchableSelect'
import { getOptionsForActionConditionFactor, typeOptions } from './type'

interface RootCauseProps {
  onHeaderClick?: () => void
  form: UseFormReturn<IncidentAndHazardSchema>
  handleAddRow: () => void
}

const RootCause: FC<RootCauseProps> = ({
  form,
  onHeaderClick,
  handleAddRow,
}) => {
  const handleRemoveAsset = (index: number) => {
    const current = form.getValues('rootCauses')
    const updated = current.filter((_, i) => i !== index)
    form.setValue('rootCauses', updated)
  }

  return (
    <div className="rounded-t-lg overflow-y-auto">
      <div
        className="flex pl-4 pt-6 gap-2 text-black font-normal text-base bg-white hover:bg-white"
        onClick={onHeaderClick}
      >
        <div className="w-full flex gap-2">
          <div>
            <i className="fa-solid fa-shoe-prints" />
          </div>
          <p>ROOT CAUSES</p>
        </div>

        <i
          className="fa-solid fa-plus text-black h-10 w-10 rounded-lg bg-yellow-300 p-3 mr-4 cursor-pointer"
          onClick={handleAddRow}
        />
      </div>
      <div className="px-12 bg-white">
        <Table>
          <TableHeader onClick={onHeaderClick}>
            <TableRow className="bg-white hover:bg-white">
              <TableHead className="text-center text-black font-normal text-base">
                TYPE
              </TableHead>
              <TableHead className="text-center text-black font-normal text-base">
                CATEGORY
              </TableHead>
              <TableHead className="text-center text-black font-normal text-base">
                ACTION / CONDITION / FACTOR
              </TableHead>
              <TableHead className="text-center text-black font-normal text-base">
                CAUSE
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {form.watch('rootCauses')?.length > 0 ? (
              form.watch('rootCauses').map((_, index) => (
                <TableRow key={index} className="bg-white hover:bg-white">
                  <TableCell className="text-center">
                    <SearchableSelect
                      positionsRefetch={() => ({})}
                      name={`rootCauses.${index}.type`}
                      options={typeOptions}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <SearchableSelect
                      positionsRefetch={() => ({})}
                      name={`rootCauses.${index}.category`}
                      options={getOptionsForActionConditionFactor([
                        form.watch(`rootCauses.${index}.type.ref`),
                      ])} // Use the new function to get the options w.r.t type selected previously
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <SearchableSelect
                      positionsRefetch={() => ({})}
                      name={`rootCauses.${index}.actionConditionFactor`}
                      options={getOptionsForActionConditionFactor([
                        form.watch(`rootCauses.${index}.type.ref`),
                        form.watch(`rootCauses.${index}.category.ref`),
                      ])}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <SearchableSelect
                      positionsRefetch={() => ({})}
                      name={`rootCauses.${index}.cause`}
                      options={getOptionsForActionConditionFactor([
                        form.watch(`rootCauses.${index}.type.ref`),
                        form.watch(`rootCauses.${index}.category.ref`),
                        form.watch(
                          `rootCauses.${index}.actionConditionFactor.ref`
                        ),
                      ])}
                    />
                  </TableCell>

                  <TableCell className="text-center flex justify-end">
                    <Button
                      variant="ghost"
                      onClick={() => handleRemoveAsset(index)}
                    >
                      <i className="fa-solid fa-trash-can text-red-500 text-xl" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="bg-white">
                  <p className="flex w-full justify-center">0 Root Causes</p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export default RootCause
