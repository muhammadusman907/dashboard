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
import CertificateHeader from '../../certificates/components/headers/certificate-header'

type Anchor = 'top' | 'left' | 'bottom' | 'right'

export default function SwipeableTemporaryDrawerSwapUser({
  isOpen = false,
  prev,
  children,
}: {
  isOpen: boolean
  prev?: string
  children: React.ReactNode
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

      const prevPath =
        prev || location?.pathname.split('/').slice(0, -2).join('/')
      console.log({ prevPath })
      setState({ ...state, [anchor]: true, isClosed: true })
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
          <CertificateHeader
            path={location?.pathname}
            onClose={toggleDrawerClose('right', false)}
            headerLogo="fa-cart-shopping"
          />
          <div className="  bg-white rounded-lg text-text ">{children}</div>
        </div>
      </SwipeableDrawer>
    </div>
  )
}
