import { FC, useState } from 'react'
import { Button } from '../../../../ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../../ui/table'
import { Checkbox } from '../../../../ui/checkbox'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../../../../ui/form'
import { Input } from '../../../../ui/input'
import { Switch } from '../../../../ui/switch'
import { UseFormReturn } from 'react-hook-form'
import {
  IncidentAndHazardSchema,
  EAssetStatus,
} from '../../schemas/IncidentAndHazardSchema'
import SearchableSelect from '../../../../utils/searchableSelect'
import Modal from '../../../../common/modals/modal'

import { useGetAssetsQuery } from '../../../../../app/services/asset'
import FormContent from './Form' // Import the new FormContent component

interface AssetsProps {
  onHeaderClick?: () => void
  form: UseFormReturn<IncidentAndHazardSchema>
  handleAddRow: () => void
}

const statusOptions = [
  { ref: EAssetStatus.MINOR_DAMAGE, label: 'Minor Damage' },
  { ref: EAssetStatus.MAJOR_DAMAGE, label: 'Major Damage' },
  { ref: EAssetStatus.DESTROYED, label: 'Destroyed' },
  { ref: EAssetStatus.UNDAMAGED, label: 'Undamaged' },
  { ref: EAssetStatus.THEFT, label: 'Theft' },
  { ref: EAssetStatus.BREAK_IN, label: 'Break-in' },
]

const Assets: FC<AssetsProps> = ({ form, onHeaderClick, handleAddRow }) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  // --- APIs ---
  const { currentData, isFetching } = useGetAssetsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })

  const assetOptions =
    currentData?.response?.map((asset) => ({
      ref: asset.id,
      label: asset.name,
    })) || []

  const closeModal = () => {
    setIsModalOpen(false)
  }

  const handleRemoveAsset = (index: number) => {
    const current = form.getValues('assets')
    const updated = current.filter((_, i) => i !== index)
    form.setValue('assets', updated)
  }

  return (
    <div className="rounded-t-lg overflow-y-auto">
      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <FormContent closeModal={closeModal} />
      </Modal>
      <Table>
        <TableHeader onClick={onHeaderClick}>
          <TableRow className="bg-white hover:bg-white h-[5rem]">
            <TableHead>
              <div className="flex items-center gap-2 text-black font-normal text-base">
                <i className="fa-solid fa-screwdriver-wrench" />
                <p>ASSETS INVOLVED</p>
              </div>
            </TableHead>
            <TableHead className="text-center text-black font-normal text-base">
              STATUS
            </TableHead>
            <TableHead className="text-center text-black font-normal text-base">
              COST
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
          {form.watch('assets')?.map((_, index) => (
            <TableRow key={index} className="bg-white hover:bg-white">
              <TableCell className="text-center">
                <div className="flex gap-2 w-[200px] mb-2 w-full">
                  <div className="flex gap-1">
                    <SearchableSelect
                      positionsRefetch={() => ({})}
                      isLoading={isFetching}
                      name={`assets.${index}.asset`}
                      options={assetOptions}
                      placeholder="Select asset"
                    />
                    <Button
                      variant="ghost"
                      className="text-xs"
                      onClick={() => setIsModalOpen(true)}
                    >
                      Add New Asset
                    </Button>
                  </div>

                  <FormField
                    control={form.control}
                    name={`assets.${index}.includeInactive`}
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal">
                          Include Inactive
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
              </TableCell>
              <TableCell className="text-center">
                <SearchableSelect
                  positionsRefetch={() => ({})}
                  name={`assets.${index}.status`}
                  options={statusOptions}
                  defaultValue={{
                    ref: EAssetStatus.UNDAMAGED,
                    label: 'Undamaged',
                  }}
                />
              </TableCell>
              <TableCell className="text-center">
                <FormField
                  control={form.control}
                  name={`assets.${index}.cost`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex items-center justify-center gap-1">
                          <p className="text-lg">$</p>
                          <Input
                            className="w-[70px] text-right"
                            {...field}
                            type="number"
                            min="0"
                            placeholder="Cost"
                            onChange={(e) =>
                              field.onChange(
                                Math.max(0, Number(e.target.value))
                              )
                            }
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TableCell>
              <TableCell className="text-center">
                <FormField
                  control={form.control}
                  name={`assets.${index}.reportable`}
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
                <Button
                  variant="ghost"
                  onClick={() => handleRemoveAsset(index)}
                >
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

export default Assets
