import { AddUserForm } from './components/addUserForm'
const OrderAddUser = () => {
  return (
    <div className="card h-full w-full flex flex-col ">
      <div className="relative bg-white rounded-lg text-text w-full    flex flex-col   items-center justify-between px-8 py-4 gap-4">
        <AddUserForm />
      </div>
    </div>
  )
}

export default OrderAddUser
