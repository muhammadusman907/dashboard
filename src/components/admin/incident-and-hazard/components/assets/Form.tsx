import { FC, useState } from 'react'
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
import SearchableSelect from '../../../../utils/searchableSelect'
import { divisions, errorMessageHandling } from '../../../../utils/helper'
import { z } from 'zod'
import { SelectionSchema } from '../../schemas/IncidentAndHazardSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useToast } from '../../../../ui/use-toast'
import {
  useCreateAssetCategoryMutation,
  useCreateAssetMutation,
  useGetAssetCategoriesQuery,
} from '../../../../../app/services/asset'

interface FormContentProps {
  closeModal: () => void
}

const assetSchema = z.object({
  name: z.string().min(1, { message: 'Asset Name is required' }),
  location: SelectionSchema.refine((data) => data?.ref, {
    message: 'Location is required',
  }),
  category: SelectionSchema.refine((data) => data?.ref, {
    message: 'Category is required',
  }),
  make: z.string().optional(),
  model: z.string().optional(),
})

const categorySchema = z.object({
  name: z.string().min(1, { message: 'Category Name is required' }),
})

type assetFormType = z.infer<typeof assetSchema>
type categoryType = z.infer<typeof categorySchema>

const FormContent: FC<FormContentProps> = ({ closeModal }) => {
  const { toast } = useToast()
  const [isCategoryEnabled, setIsCategoryEnabled] = useState<boolean>(false)

  const assetForm = useForm<assetFormType>({
    resolver: zodResolver(assetSchema),
  })
  const categoryForm = useForm<categoryType>({
    resolver: zodResolver(categorySchema),
  })

  // --- APIs ---
  const [createAssetMutation, { isLoading }] = useCreateAssetMutation()
  const [createAssetCategoryMutation] = useCreateAssetCategoryMutation()
  const { currentData, isFetching } = useGetAssetCategoriesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })

  const categoryOptions =
    currentData?.response?.map((category) => ({
      ref: category.id,
      label: category.name,
    })) || []

  const onSubmitCreateAsset = (data: assetFormType) => {
    createAssetMutation({
      name: data.name,
      location: data.location.ref,
      categoryId: data.category.ref,
      make: data.make,
      model: data.model,
    })
      .unwrap()
      .then((resp) => {
        toast({
          title: 'Success',
          description: resp.response,
        })
        closeModal()
      })
      .catch((e: any) => {
        toast({
          variant: 'destructive',
          title: 'Operation Failed',
          description: errorMessageHandling(e),
        })
      })
  }

  const onSubmitCreateCategory = (data: categoryType) => {
    createAssetCategoryMutation(data)
      .unwrap()
      .then((resp) => {
        toast({
          title: 'Success',
          description: resp.response,
        })
        closeModal()
      })
      .catch((e: any) => {
        toast({
          variant: 'destructive',
          title: 'Operation Failed',
          description: errorMessageHandling(e),
        })
      })
  }

  const handleAssetSave = () => {
    assetForm.trigger()
    const { errors } = assetForm.formState
    // Check if there are any validation errors
    if (Object.keys(errors).length === 0)
      assetForm.handleSubmit(onSubmitCreateAsset)()
  }

  const handleCategorySave = () => {
    assetForm.trigger()
    const { errors } = categoryForm.formState
    // Check if there are any validation errors
    if (Object.keys(errors).length === 0)
      categoryForm.handleSubmit(onSubmitCreateCategory)()
  }

  return (
    <div className="px-10">
      <h2 className="text-lg font-semibold mb-4">{`Create ${isCategoryEnabled ? 'Category' : 'Asset'}`}</h2>
      <Form {...assetForm}>
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
          <FormField
            disabled={isCategoryEnabled}
            control={assetForm.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            disabled={isCategoryEnabled}
            control={assetForm.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <SearchableSelect
                    positionsRefetch={() => ({})}
                    {...field}
                    required
                    label="Location"
                    options={divisions}
                    placeholder="Select location"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            disabled={isCategoryEnabled}
            control={assetForm.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <>
                    <SearchableSelect
                      positionsRefetch={() => ({})}
                      {...field}
                      isLoading={isFetching}
                      required
                      label="Category"
                      options={categoryOptions}
                      placeholder="Select category"
                    />
                    {!isCategoryEnabled && (
                      <i
                        className="fa-solid fa-plus text-center text-xs  w-full p-0 cursor-pointer"
                        onClick={() => setIsCategoryEnabled(true)}
                      >
                        Add New Category
                      </i>
                    )}
                  </>
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            disabled={isCategoryEnabled}
            control={assetForm.control}
            name="make"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Make</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            disabled={isCategoryEnabled}
            control={assetForm.control}
            name="model"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Model</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {isCategoryEnabled && (
            <Form {...categoryForm}>
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <FormField
                  control={categoryForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          )}
          <div className="flex justify-start space-x-2">
            {isCategoryEnabled ? (
              <>
                <Button
                  className="text-black"
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setIsCategoryEnabled(false)
                    categoryForm.reset()
                  }}
                >
                  Cancel
                </Button>
                <Button
                  className="text-black"
                  type="button"
                  onClick={handleCategorySave}
                >
                  Add Category
                </Button>
              </>
            ) : (
              <>
                <Button
                  className="text-black"
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    closeModal()
                    assetForm.reset()
                    categoryForm.reset()
                  }}
                >
                  Cancel
                </Button>
                <Button
                  disabled={isLoading}
                  className="text-black"
                  type="button"
                  onClick={handleAssetSave}
                >
                  Save
                </Button>
              </>
            )}
          </div>
        </form>
      </Form>
    </div>
  )
}

export default FormContent
