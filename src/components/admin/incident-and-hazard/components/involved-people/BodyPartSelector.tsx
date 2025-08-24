// Import necessary dependencies and components
import { FC, useState, useMemo } from 'react'
import Modal from '../../../../common/modals/modal'
import {
  EArmPart,
  EBodyPart,
  EHeadPart,
  ELegPart,
  EHumanPart,
  EInjury,
  IncidentAndHazardSchema,
} from '../../schemas/IncidentAndHazardSchema'
import { UseFormReturn, useFieldArray } from 'react-hook-form'
import { Table, TableBody, TableCell, TableHead } from '@material-ui/core'
import { Button } from '../../../../ui/button'
import { TableHeader, TableRow } from '../../../../ui/table'
import { Textarea } from '../../../../ui/textarea'
import { ScrollArea } from '../../../../ui/scroll-area'
import {
  HeadOptions,
  ArmOptions,
  LegOptions,
  BodyOptions,
  injuryOptions,
  options,
} from './type'

// Define props interface for BodyPartSelector component
interface BodyPartSelectorProps {
  form: UseFormReturn<IncidentAndHazardSchema>
  index: number
}

// BodyPartSelector component
const BodyPartSelector: FC<BodyPartSelectorProps> = ({ form, index }) => {
  // State variables
  const [hoverPart, setHoverPart] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selection, setSelection] = useState<{
    humanPart: string
    index: number
  } | null>(null)
  const [tempInjury, setTempInjury] = useState({
    humanPart: '' as EHumanPart,
    bodyPart: {
      ref: '' as EArmPart | EHeadPart | ELegPart | EBodyPart,
      label: '',
    },
    injury: { ref: '' as EInjury, label: '' },
    description: '',
  })
  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [errors, setErrors] = useState({ bodyPart: '', injury: '' })

  // Use react-hook-form's useFieldArray to manage injuries array
  const { append, fields, remove, update } = useFieldArray({
    control: form.control,
    name: `involvedPeople.${index}.injuries`,
  })

  // Memoized array of selected body parts
  const selectedParts = useMemo(() => {
    return fields.map((field) => field.humanPart)
  }, [fields])

  // Function to close the modal and reset temporary state
  const closeModal = () => {
    setIsModalOpen(false)
    setSelection(null)
    setTempInjury({
      humanPart: '' as EHumanPart,
      bodyPart: {
        ref: '' as EArmPart | EHeadPart | ELegPart | EBodyPart,
        label: '',
      },
      injury: { ref: '' as EInjury, label: '' },
      description: '',
    })
    setEditIndex(null)
    setErrors({ bodyPart: '', injury: '' })
  }

  // Function to get body part options based on selected human part
  const getBodyPartOptions = (humanPart: EHumanPart) => {
    switch (humanPart) {
      case EHumanPart.HEAD:
        return HeadOptions
      case EHumanPart.LEFT_HAND:
      case EHumanPart.RIGHT_HAND:
        return ArmOptions
      case EHumanPart.LEFT_LEG:
      case EHumanPart.RIGHT_LEG:
        return LegOptions
      case EHumanPart.BODY:
        return BodyOptions
      default:
        return []
    }
  }

  // Event handlers
  const handleBodyPartChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedOption = getBodyPartOptions(tempInjury.humanPart).find(
      (option) => option.ref === event.target.value
    )
    setTempInjury((prev) => ({
      ...prev,
      bodyPart: {
        ref: event.target.value as EArmPart | EHeadPart | ELegPart | EBodyPart,
        label: selectedOption?.label || '',
      },
    }))
    setErrors((prev) => ({ ...prev, bodyPart: '' }))
  }

  const handleInjuryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOption = injuryOptions.find(
      (option) => option.ref === event.target.value
    )
    setTempInjury((prev) => ({
      ...prev,
      injury: {
        ref: event.target.value as EInjury,
        label: selectedOption?.label || '',
      },
    }))
    setErrors((prev) => ({ ...prev, injury: '' }))
  }

  const handleDescriptionChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setTempInjury((prev) => ({
      ...prev,
      description: event.target.value,
    }))
  }

  const validateForm = () => {
    let isValid = true
    const newErrors = { bodyPart: '', injury: '' }

    if (!tempInjury.bodyPart.ref) {
      newErrors.bodyPart = 'Body part is required'
      isValid = false
    }

    if (!tempInjury.injury.ref) {
      newErrors.injury = 'Injury type is required'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleDone = () => {
    if (validateForm()) {
      if (editIndex !== null) {
        update(editIndex, tempInjury)
      } else {
        append(tempInjury)
      }
      closeModal()
    }
  }

  const handleRemove = (index: number) => {
    remove(index)
  }

  const handleEdit = (index: number) => {
    setTempInjury(fields[index] as any)
    setEditIndex(index)
    setIsModalOpen(true)
  }

  const handlePartClick = (part: (typeof options)[0], i: number) => {
    const existingInjuryIndex = fields.findIndex(
      (field) => field.humanPart === part.id
    )
    if (existingInjuryIndex !== -1) {
      setTempInjury(fields[existingInjuryIndex] as any)
      setEditIndex(existingInjuryIndex)
    } else {
      setTempInjury((prev) => ({
        ...prev,
        humanPart: part.id,
        bodyPart: {
          ref: '' as EArmPart | EHeadPart | ELegPart | EBodyPart,
          label: '',
        },
      }))
      setEditIndex(null)
    }
    setSelection({
      humanPart: part.id,
      index: i,
    })
    setIsModalOpen(true)
  }

  // Render component
  return (
    <div className="flex flex-col items-center p-4">
      {/* Modal for adding/editing injuries */}
      {(selection || editIndex !== null) && (
        <Modal isOpen={isModalOpen} onClose={closeModal}>
          <div className="space-y-2 flex flex-col mt-8">
            <select
              className={`p-2 border rounded ${errors.bodyPart ? 'border-red-500' : ''}`}
              value={tempInjury.bodyPart.ref}
              onChange={handleBodyPartChange}
            >
              <option value="">Select Body Part</option>
              {getBodyPartOptions(tempInjury.humanPart).map((option) => (
                <option key={option.ref} value={option.ref}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.bodyPart && (
              <p className="text-red-500 text-sm">{errors.bodyPart}</p>
            )}
            <select
              className={`p-2 border rounded ${errors.injury ? 'border-red-500' : ''}`}
              value={tempInjury.injury.ref}
              onChange={handleInjuryChange}
            >
              <option value="">Select Injury</option>
              {injuryOptions.map((option) => (
                <option key={option.ref} value={option.ref}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.injury && (
              <p className="text-red-500 text-sm">{errors.injury}</p>
            )}
            <Textarea
              placeholder="Description"
              value={tempInjury.description}
              onChange={handleDescriptionChange}
            />
          </div>
          <Button
            className="mt-4 w-full"
            onClick={handleDone}
            disabled={!tempInjury.bodyPart.ref || !tempInjury.injury.ref}
          >
            {editIndex !== null ? 'Update' : 'Done'}
          </Button>
        </Modal>
      )}
      <h1 className="text-xl font-bold mb-4">Select Area of Injury</h1>
      {/* Human body image with clickable areas */}
      <div className="relative">
        <img
          src="https://www.svgrepo.com/show/76394/standing-human-body-silhouette.svg"
          alt="Human Body"
          className="w-[300px] h-auto"
        />
        {options?.map((part, i) => (
          <div
            key={part.id}
            title={part.label}
            className={`absolute bg-transparent cursor-pointer transition-all duration-200 ${
              hoverPart === part.id || selectedParts.includes(part.id)
                ? 'border-2 border-red-500'
                : 'border border-transparent'
            }`}
            style={part.style}
            onMouseEnter={() => setHoverPart(part.id)}
            onMouseLeave={() => setHoverPart(null)}
            onClick={() => handlePartClick(part, i)}
          />
        ))}
      </div>
      {/* Display hovered part label */}
      <div className="mt-4">
        {hoverPart ? (
          <span>{options.find((part) => part.id === hoverPart)?.label}</span>
        ) : (
          <span>-</span>
        )}
      </div>
      {/* Table of added injuries */}
      <div className="mt-8 w-full">
        {fields.length > 0 ? (
          <ScrollArea className="h-[200px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableCell>
                    <TableHead>Body Part</TableHead>
                  </TableCell>
                  <TableCell>
                    <TableHead>Injury Type</TableHead>
                  </TableCell>
                  <TableCell>
                    <TableHead>Description</TableHead>
                  </TableCell>
                  <TableCell>
                    <TableHead>Action</TableHead>
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fields.map((field, fieldIndex) => (
                  <TableRow key={field.id}>
                    <TableCell>{field.bodyPart?.label || ''}</TableCell>
                    <TableCell>{field.injury?.label || ''}</TableCell>
                    <TableCell className="relative">
                      <span
                        className="truncate max-w-[200px] inline-block"
                        title={field.description || ''}
                      >
                        {field.description || ''}
                      </span>
                    </TableCell>
                    <TableCell>
                      <i
                        className="fa-solid fa-edit text-blue-500 text-xl mr-2 cursor-pointer"
                        onClick={() => handleEdit(fieldIndex)}
                      />
                      <i
                        className="fa-solid fa-trash-can text-red-500 text-xl cursor-pointer"
                        onClick={() => handleRemove(fieldIndex)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        ) : (
          <p className="text-gray-500">No injuries added yet.</p>
        )}
      </div>
    </div>
  )
}

export default BodyPartSelector
