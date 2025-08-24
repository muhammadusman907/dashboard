import React from 'react'
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer'
import Header from '../../../ui/sidebar/header'
import { useLocation, useNavigate } from 'react-router-dom'
import SwipeableTemporaryDrawerView from '../../orders/components/drawer-view'

type Anchor = 'top' | 'left' | 'bottom' | 'right'

export default function SwipeableTemporaryDrawer({
  isOpen = false,
}: {
  isOpen: boolean
}) {
  const location = useLocation()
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

      // setState({ ...state, [anchor]: open })

      const prevPath = location.pathname.split('/').slice(0, -1).join('/')
      // navigate(prevPath)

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
      {/* <Button onClick={toggleDrawer('right', true)}>{'right'}</Button> */}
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
          <Header />

          <div className="card h-full w-full flex flex-col ">
            {/* <div className="w-full space-y-2 bg-white rounded-md px-2"> */}
            <div className=" px-4 py-2 bg-white rounded-lg text-text ">
              {/* <CourseDataTable /> */}
              order listing
              <SwipeableTemporaryDrawerView isOpen={false} />
            </div>
          </div>
        </div>
      </SwipeableDrawer>
    </div>
  )
}
