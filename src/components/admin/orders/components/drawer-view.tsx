import React from 'react'
// import clsx from "clsx";
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer'
// import Button from "@material-ui/core/Button";
// import List from "@material-ui/core/List";
// import Divider from "@material-ui/core/Divider";
// import ListItem from "@material-ui/core/ListItem";
// import ListItemIcon from "@material-ui/core/ListItemIcon";
// import ListItemText from "@material-ui/core/ListItemText";
// import InboxIcon from "@material-ui/icons/MoveToInbox";
// import MailIcon from "@material-ui/icons/Mail";
// import Header from "../../../ui/sidebar/header";
import { useLocation, useNavigate } from 'react-router-dom'
// import CourseDataTable from "../../../common/course-table";
// import SwipeableTemporaryDrawerEdit from "./drawer-edit";
//import AdminHeader from '../../../ui/sidebar/admin-header';
import AdminHeader from '../../../ui/sidebar/online-training-header'
import OrderView from '../order-view'

type Anchor = 'top' | 'left' | 'bottom' | 'right'

export default function SwipeableTemporaryDrawerView({
  isOpen = false,
  prev,
}: {
  isOpen: boolean
  prev?: string
}) {
  const location = useLocation()
  // const history = useHistory();
  console.log({ location }, 'prevPath')

  const navigate = useNavigate()

  const [state, setState] = React.useState({
    right: isOpen,
    isClosed: false,
  })

  const toggleDrawer =
    (anchor: Anchor, open: boolean) =>
    (event: React.KeyboardEvent | React.MouseEvent) => {
      if (
        event &&
        event.type === 'keydown' &&
        ((event as React.KeyboardEvent).key === 'Tab' ||
          (event as React.KeyboardEvent).key === 'Shift')
      ) {
        return
      }

      setState({ ...state, [anchor]: open })
    }
  console.log({ prev })
  const toggleDrawerClose =
    (anchor: Anchor, open: boolean) =>
    (event: React.KeyboardEvent | React.MouseEvent) => {
      if (
        event &&
        event.type === 'keydown' &&
        ((event as React.KeyboardEvent).key === 'Tab' ||
          (event as React.KeyboardEvent).key === 'Shift')
      ) {
        return
      }

      const prevPath = location?.pathname.split('/').slice(0, -2).join('/')
      setTimeout(() => {
        setState({ ...state, [anchor]: open, isClosed: true })
        navigate(prevPath as string)
      }, 1000)
    }
  const handleBackdropClick = (event: any) => {
    // Prevent closing on backdrop click
    event.stopPropagation()
  }
  const handleClose = (_: any) => {
    if (_?.reason === 'backdropClick')
      return handleBackdropClick(_.event) // Call your custom handler
    // Close the drawer
    else return toggleDrawerClose('right', false)
  }
  return (
    <div>
      {/* <Link to={'/admin/orders/view'}>
          <Button onClick={toggleDrawer('right', true)}>{'view show'}</Button>
      </Link> */}

      <SwipeableDrawer
        anchor={'right'}
        open={state['right']}
        onOpen={toggleDrawer('right', true)}
        onClose={handleClose}
        ModalProps={{
          keepMounted: false,
        }}
      >
        <div
          className={`slide-right-to-left slide-in ${state.isClosed && 'slide-out'}  rounded-xxl`}
        >
          <AdminHeader
            path={location?.pathname}
            onClose={toggleDrawerClose('right', false)}
            headerLogo="fa-cart-shopping"
          />

          {/* <Link to={"/admin/orders/edit"}>
              <Button onClick={toggleDrawer("right", true)}>
                {"view edit"}
              </Button>
            </Link> */}
          {/* <div className="w-full space-y-2 bg-white rounded-md px-2"> */}
          <div className="  bg-white rounded-lg text-text ">
            {/* <CourseDataTable /> */}
            <OrderView />
            {/* <SwipeableTemporaryDrawerEdit isOpen={false} prev={location?.pathname} /> */}
            {/* View */}
          </div>

          {/* </div> */}
          {/* <CourseDataListing /> */}
        </div>
      </SwipeableDrawer>
    </div>
  )
}
