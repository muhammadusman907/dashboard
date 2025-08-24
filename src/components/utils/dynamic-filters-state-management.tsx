import { Dispatch, FC, SetStateAction } from 'react'
import { Badge } from '../ui/Badge'
import { X } from 'lucide-react'
import { cn } from './cn'
import { displayDateNew } from './helper'

// Define types
type FilterItem = {
  label?: string
  value?: string
}

type DynamicFilters = {
  id?: string | null
  workers?: FilterItem[]
  locations?: FilterItem[]
  timezone?: FilterItem[]
  positions?: FilterItem[]
  supervisedBy?: FilterItem[]
  emergencyRoles?: FilterItem[]
  course_name?: FilterItem[]
  categories?: FilterItem[]
  email?: FilterItem[]
  created_on?: Date | string | null
  start_date?: Date | string | null
  end_date?: Date | string | null
  workerType?: FilterItem[]
  greenHand?: FilterItem[]
  emergencyContactsAdded?: FilterItem[]
  status?: FilterItem[]
  progress?: number
  phoneNumberContains?: string | null
}

type DynamicFiltersStateManagementProps = {
  dynamicFilters: DynamicFilters
  setDynamicFilters: Dispatch<SetStateAction<DynamicFilters>>
  setFilters: any
}

const DynamicFiltersStateManagement: FC<DynamicFiltersStateManagementProps> = ({
  dynamicFilters,
  setDynamicFilters,
  setFilters,
}: any) => {
  // This function will remove the filters line by line on the applied filter component.
  const handleUnselect = (
    key: keyof DynamicFilters,
    valueToDelete?: string
  ) => {
    setDynamicFilters((prevFilters: any) => {
      const isArray = Array.isArray(prevFilters[key])

      return {
        ...prevFilters,
        [key]: isArray
          ? (prevFilters[key] as FilterItem[]).filter(
              (item) => item.value !== valueToDelete
            )
          : null, // or you can use an empty string ''
      }
    })

    setFilters((prevFilters: any) => {
      const isArray = Array.isArray(prevFilters[key])

      return {
        ...prevFilters,
        [key]: isArray
          ? (prevFilters[key] as FilterItem[]).filter(
              (item) => item.value !== valueToDelete
            )
          : null, // or you can use an empty string ''
      }
    })
  }

  return (
    <div>
      {(dynamicFilters?.id ||
        dynamicFilters?.phoneNumberContains ||
        dynamicFilters?.categories?.length ||
        dynamicFilters?.workers?.length ||
        dynamicFilters?.course_name?.length ||
        dynamicFilters?.locations?.length ||
        dynamicFilters?.supervisedBy?.length ||
        dynamicFilters?.timezone?.length ||
        dynamicFilters?.positions?.length ||
        dynamicFilters?.emergencyRoles?.length ||
        dynamicFilters?.workerType?.length ||
        dynamicFilters?.emergencyContactsAdded?.length ||
        dynamicFilters?.greenHand?.length ||
        dynamicFilters?.email?.length ||
        dynamicFilters?.status?.length ||
        dynamicFilters?.created_on ||
        dynamicFilters?.start_date ||
        dynamicFilters?.end_date) && (
        <div className="bg-gray-100 p-2 rounded-sm flex flex-row flex-wrap">
          <h3 className="mr-2">Applied Filters :</h3>
          {dynamicFilters?.categories &&
            dynamicFilters?.categories?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.value}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Category: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('categories', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.workers &&
            dynamicFilters?.workers?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.value}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Worker: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('workers', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.locations &&
            dynamicFilters?.locations?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.value}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Location: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('locations', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.timezone &&
            dynamicFilters?.timezone?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.value}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Timezone: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('timezone', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.positions &&
            dynamicFilters?.positions?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.value}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Positions: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('positions', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.supervisedBy &&
            dynamicFilters?.supervisedBy?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.value}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Supervised By: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('supervisedBy', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.emergencyRoles &&
            dynamicFilters?.emergencyRoles?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.value}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Emergency Roles: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('emergencyRoles', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.course_name &&
            dynamicFilters?.course_name?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.value}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {d.label}
                  <button
                    onClick={() => {
                      handleUnselect('course_name', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.email &&
            dynamicFilters?.email?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.label}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {d.value}
                  <button
                    onClick={() => {
                      handleUnselect('email', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.id && (
            <Badge
              key={dynamicFilters?.id}
              className={cn('', ' text-black mr-2', '')}
              data-fixed={'option.fixed'}
              // data-disabled={disabled || undefined}
            >
              {dynamicFilters.id}
              <button
                onClick={() => {
                  handleUnselect('id')
                }}
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
              </button>
            </Badge>
          )}
          {dynamicFilters?.phoneNumberContains && (
            <Badge
              key={dynamicFilters?.phoneNumberContains}
              className={cn('', ' text-black mr-2', '')}
              data-fixed={'option.fixed'}
              // data-disabled={disabled || undefined}
            >
              {dynamicFilters.phoneNumberContains}
              <button
                onClick={() => {
                  handleUnselect('phoneNumberContains')
                }}
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
              </button>
            </Badge>
          )}
          {dynamicFilters?.start_date && (
            <Badge
              key={'start_date'}
              className={cn('', ' text-black mr-2', '')}
              data-fixed={'option.fixed'}
              // data-disabled={disabled || undefined}
            >
              {' Start Date: ' + displayDateNew(dynamicFilters.start_date)}

              <button
                onClick={() => {
                  handleUnselect('start_date')
                }}
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
              </button>
            </Badge>
          )}
          {dynamicFilters?.status &&
            dynamicFilters?.status?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.label}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Status: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('status', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.workerType &&
            dynamicFilters?.workerType?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.label}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Worker Type: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('workerType', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.greenHand &&
            dynamicFilters?.greenHand?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.label}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Green Hand: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('greenHand', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}
          {dynamicFilters?.emergencyContactsAdded &&
            dynamicFilters?.emergencyContactsAdded?.map(
              (d: { label: string; value: string }) => (
                <Badge
                  key={d.label}
                  className={cn('', ' text-black mr-2', '')}
                  data-fixed={'option.fixed'}
                  // data-disabled={disabled || undefined}
                >
                  {'Emergency Contacts Added: ' + d.label}
                  <button
                    onClick={() => {
                      handleUnselect('emergencyContactsAdded', d.value)
                    }}
                  >
                    <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
                  </button>
                </Badge>
              )
            )}

          {dynamicFilters?.end_date && (
            <Badge
              key={'end_date'}
              className={cn('', ' text-black mr-2', '')}
              data-fixed={'option.fixed'}
              // data-disabled={disabled || undefined}
            >
              {'End Date: ' + displayDateNew(dynamicFilters.end_date)}

              <button
                onClick={() => {
                  handleUnselect('end_date')
                }}
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
              </button>
            </Badge>
          )}

          {dynamicFilters?.created_on && (
            <Badge
              key={'created_on'}
              className={cn('', ' text-black mr-2', '')}
              data-fixed={'option.fixed'}
              // data-disabled={disabled || undefined}
            >
              {'Created On: ' + displayDateNew(dynamicFilters.created_on)}

              <button
                onClick={() => {
                  handleUnselect('created_on')
                }}
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground " />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}

export default DynamicFiltersStateManagement
