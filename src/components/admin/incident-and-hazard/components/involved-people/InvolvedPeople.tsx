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
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '../../../../ui/form'
import { Input } from '../../../../ui/input'
import { Switch } from '../../../../ui/switch'
import { UseFormReturn } from 'react-hook-form'
import {
  IncidentAndHazardSchema,
  EPeopleInvolvement,
  EInvolvement,
} from '../../schemas/IncidentAndHazardSchema'
import SearchableSelect from '../../../../utils/searchableSelect'
import BodyPartSelector from './BodyPartSelector'
import Modal from '../../../../common/modals/modal'
import { useFindAllWorkersQuery } from '../../../../../app/services/api'

interface InvolvedPeopleProps {
  onHeaderClick?: () => void
  form: UseFormReturn<IncidentAndHazardSchema>
  handleAddRow: () => void
}

const peopleTypeOptions = [
  { ref: EPeopleInvolvement.EMPLOYEE, label: 'Employee' },
  { ref: EPeopleInvolvement.CONTRACTOR, label: 'Contractor' },
  { ref: EPeopleInvolvement.MEMBER_OF_PUBLIC, label: 'Member of Public' },
]

const involvementOptions = [
  { ref: EInvolvement.NEAR_LOSS, label: 'Near Loss' },
  { ref: EInvolvement.ILLNESS, label: 'Illness' },
  { ref: EInvolvement.MEDICAL_TREATMENT, label: 'Medical Treatment' },
  { ref: EInvolvement.FIRST_AID, label: 'First Aid' },
  { ref: EInvolvement.FATALITY, label: 'Fatality' },
  { ref: EInvolvement.WITNESS, label: 'Witness' },
  { ref: EInvolvement.VIOLATION, label: 'Violation' },
  { ref: EInvolvement.WORK_REFUSAL, label: 'Work Refusal' },
  { ref: EInvolvement.BYSTANDER, label: 'Bystander' },
  { ref: EInvolvement.RESPONDER, label: 'Responder' },
  { ref: EInvolvement.SUPERVISOR_ON_SITE, label: 'Supervisor On Site' },
  { ref: EInvolvement.CONTRIBUTOR, label: 'Contributor' },
]
const InvolvedPeople: FC<InvolvedPeopleProps> = ({
  form,
  onHeaderClick,
  handleAddRow,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedModalIndex, setSelectedModalIndex] = useState<number>(0)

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

  const closeModal = () => {
    setIsModalOpen(false)
  }

  const handleRemovePerson = (index: number) => {
    const currentPeople = form.getValues('involvedPeople')
    const updatedPeople = currentPeople.filter((_, i) => i !== index)
    form.setValue('involvedPeople', updatedPeople)
  }

  return (
    <div className="rounded-t-lg overflow-y-auto">
      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <BodyPartSelector form={form} index={selectedModalIndex} />
      </Modal>
      <Table>
        <TableHeader onClick={onHeaderClick}>
          <TableRow className="bg-white hover:bg-white h-[5rem]">
            <TableHead>
              <div className="flex items-center gap-2 text-black font-normal text-base">
                <i className="fa-solid fa-user" />
                <p className="w-max">PEOPLE INVOLVED</p>
              </div>
            </TableHead>
            <TableHead className="text-center text-black font-normal text-base">
              INVOLVEMENT
            </TableHead>
            <TableHead className="text-center text-black font-normal text-base">
              RESTRICTED WORK
            </TableHead>
            <TableHead className="text-center text-black font-normal text-base">
              TIME LOST
            </TableHead>
            <TableHead className="text-center text-black font-normal text-base">
              INJURIES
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
          {form.watch('involvedPeople')?.map((_, index) => (
            <TableRow key={index} className="bg-white hover:bg-white">
              <TableCell className="text-center">
                <div className="flex w-full gap-2">
                  <SearchableSelect
                    positionsRefetch={() => ({})}
                    name={`involvedPeople.${index}.people.type`}
                    options={peopleTypeOptions}
                    placeholder="Select type"
                  />

                  {form.watch(`involvedPeople.${index}.people.type.ref`) ===
                    EPeopleInvolvement.CONTRACTOR && (
                    <FormField
                      control={form.control}
                      name={`involvedPeople.${index}.people.company`}
                      render={({ field }) => (
                        <FormItem className="w-max">
                          <FormControl>
                            <Input {...field} placeholder="Company" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>
                {form.watch(`involvedPeople.${index}.people.type.ref`) && (
                  <FormField
                    control={form.control}
                    name={`involvedPeople.${index}.people.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <SearchableSelect
                            positionsRefetch={() => ({})}
                            {...field}
                            name={`involvedPeople.${index}.people.name`}
                            isLoading={isFetching}
                            placeholder="Name"
                            options={workerOptions || []}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                )}
              </TableCell>
              <TableCell className="text-center">
                <SearchableSelect
                  positionsRefetch={() => ({})}
                  name={`involvedPeople.${index}.involvement`}
                  options={involvementOptions}
                  placeholder="Select involvement"
                />
              </TableCell>
              <TableCell className="text-center">
                <FormField
                  control={form.control}
                  name={`involvedPeople.${index}.restrictedWork`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex items-center gap-2 text-center">
                          <Input
                            className="w-[70px]"
                            {...field}
                            type="number"
                            min="0"
                            placeholder="Days"
                            onChange={(e) =>
                              field.onChange(
                                Math.max(0, Number(e.target.value))
                              )
                            }
                          />
                          <p>Days</p>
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
                  name={`involvedPeople.${index}.timeLost`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex items-center gap-2 text-center">
                          <Input
                            className="w-[70px]"
                            {...field}
                            type="number"
                            min="0"
                            placeholder="Days"
                            onChange={(e) =>
                              field.onChange(
                                Math.max(0, Number(e.target.value))
                              )
                            }
                          />
                          <p>Days</p>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TableCell>
              <TableCell>
                <div className="text-center flex flex-col gap-2">
                  {Array.isArray(
                    form.watch(`involvedPeople.${index}.injuries`)
                  ) &&
                    Number(
                      form.watch(`involvedPeople.${index}.injuries`)?.length
                    ) > 0 && (
                      <ul className="list-disc text-left space-y-2">
                        {form
                          .watch(`involvedPeople.${index}.injuries`)
                          ?.map((injury, injuryIndex) => (
                            <li
                              key={injuryIndex}
                              className="bg-yellow-100 p-1 rounded-md"
                            >
                              {injury?.bodyPart?.label} -{' '}
                              {injury?.injury?.label}
                            </li>
                          ))}
                      </ul>
                    )}
                  <Button
                    className="w-max text-black"
                    onClick={() => {
                      setSelectedModalIndex(index)
                      setIsModalOpen(true)
                    }}
                  >
                    Add Injury
                  </Button>
                </div>
              </TableCell>
              <TableCell className="text-center">
                <FormField
                  control={form.control}
                  name={`involvedPeople.${index}.reportable`}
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
              <TableCell>
                <div className="text-center flex justify-end">
                  <Button
                    variant="ghost"
                    onClick={() => handleRemovePerson(index)}
                  >
                    <i className="fa-solid fa-trash-can text-red-500 text-xl" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default InvolvedPeople
