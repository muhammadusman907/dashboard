import React from 'react'
import { UseFormReturn } from 'react-hook-form'
import { IncidentAndHazardSchema } from '../schemas/IncidentAndHazardSchema'
import { ImageInput } from '../../../ui/forms/file-inputs'

interface PhotoProps {
  form: UseFormReturn<IncidentAndHazardSchema>
  setOptimizeImageFile: React.Dispatch<React.SetStateAction<File | null>>
}

const Photo: React.FC<PhotoProps> = ({
  form,

  setOptimizeImageFile,
}) => {
  async function singleImageHandler(originalFile: File) {
    setOptimizeImageFile(originalFile)
  }

  return (
    <div className="bg-white p-4">
      {!form.getValues('photo') && (
        <p className="text-lg text-center py-4">Upload Incident Image</p>
      )}
      <ImageInput
        key={1}
        register={form.register('photo')}
        placeholder={'Incident Image'}
        accept={'.jpeg,.jpg,.png,.svg,.webp'}
        reset={form.reset}
        getValues={form.getValues}
        setValue={form.setValue}
        onChange={singleImageHandler}
        onRemove={setOptimizeImageFile}
        required={false}
      />
    </div>
  )
}

export default Photo
