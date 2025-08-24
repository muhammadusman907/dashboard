import React from 'react'
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer'

import { useLocation, useNavigate } from 'react-router-dom'
import AdminHeader from '../../../ui/sidebar/online-training-header'
import '../style.css'
import OrderDataTable from '../../../common/tables/order-table'

type Anchor = 'top' | 'left' | 'bottom' | 'right'

export default function SwipeableTemporaryDrawer({
  isOpen = false,
  // prev,
}: {
  isOpen: boolean
  prev?: string
}) {
  const location = useLocation()
  const navigate = useNavigate()

  const [state, setState] = React.useState({
    right: isOpen,
  })
  // const [openChild, setOpenChild] = React.useState(false);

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
      const prevPath = location?.pathname.split('/').slice(0, -1).join('/')
      console.log({ prevPath })
      navigate(prevPath as string)
    }

  const handleBackdropClick = (event: any) => {
    // Prevent closing on backdrop click
    event.stopPropagation()
  }
  const handleClose = (_: any) => {
    if (_?.reason === 'backdropClick')
      return handleBackdropClick(_.event) // Call your custom handler
    // Close the drawer
    else return toggleDrawer('right', false)
  }

  return (
    <div>
      <SwipeableDrawer
        anchor={'right'}
        open={state['right']}
        onOpen={toggleDrawer('right', true)}
        onClose={handleClose}
        ModalProps={{
          keepMounted: false,
        }}
      >
        <div className=" w-[calc(100vw-120px)]">
          <AdminHeader
            path={location?.pathname}
            onClose={toggleDrawer('right', false)}
            headerLogo="fa-cart-shopping"
          />
          <div className="card h-full w-full flex flex-col">
            <OrderDataTable />
          </div>
        </div>
      </SwipeableDrawer>
    </div>
  )
}
