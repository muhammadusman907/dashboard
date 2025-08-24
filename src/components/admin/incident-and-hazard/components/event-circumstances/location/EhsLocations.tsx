import React from 'react'
import SearchableSelect from '../../../../../utils/searchableSelect'
import { divisions } from '../../../../../utils/helper'

interface EhsLocationsProps {}

const EhsLocations: React.FC<EhsLocationsProps> = () => {
  return (
    <div className="space-y-2">
      <SearchableSelect
        positionsRefetch={() => ({})}
        name="eventCircumstances.locationDetails.details.location"
        options={divisions}
        required={false}
      />
    </div>
  )
}

export default EhsLocations
