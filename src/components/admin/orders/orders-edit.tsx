// import CourseDataTable from "../../common/course-table";
import SwipeableTemporaryDrawerEdit from './components/drawer-edit'
import OrderSwapUser from './order-swap-user'

const OrdersEdit = () => {
  return (
    <div className="card h-full w-full flex flex-col ">
      {/* <div className="w-full space-y-2 bg-white rounded-md px-2"> */}
      <div className=" px-4 py-2 bg-white rounded-lg text-text ">
        orders
        {/* <CourseDataTable /> */}
      </div>

      <SwipeableTemporaryDrawerEdit isOpen={true}>
        <OrderSwapUser />
      </SwipeableTemporaryDrawerEdit>
      {/* </div> */}
      {/* <CourseDataListing /> */}
    </div>
  )
}

export default OrdersEdit
