import { FC } from 'react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '../../ui/card'

export type PermissionModalProps = {
  type: string
  title: string
  description: string
  view: string
}

export type PermissionModalCardType = {
  modalProps: PermissionModalProps
}

const PermissionModalCard: FC<PermissionModalCardType> = ({ modalProps }) => {
  return (
    <Card className="m-0 border-none">
      <CardHeader className="flex items-center">
        <i className="fa-solid fa-lock" />
        <div className="flex flex-col">
          <span className="text-center font-semibold text-gray-500">
            {modalProps.type}
          </span>
          <CardTitle className="text-xl font-semibold">
            {modalProps.title}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <CardTitle>Description</CardTitle>
        <CardDescription>{modalProps.description}</CardDescription>
        <CardTitle className="mt-5">View</CardTitle>
        <CardDescription>{modalProps.view}</CardDescription>
      </CardContent>
    </Card>
  )
}

export default PermissionModalCard
