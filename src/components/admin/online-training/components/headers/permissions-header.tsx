import { FC } from 'react'
import { LoginState } from '../../../../../app/types'
import { Button } from '../../../../ui/button'

type PermissionsHeaderType = {
  loginValue: LoginState
}

const PermissionsHeader: FC<PermissionsHeaderType> = () => {
  return <Button className="w-60 text-black">Save Permission</Button>
}

export default PermissionsHeader
