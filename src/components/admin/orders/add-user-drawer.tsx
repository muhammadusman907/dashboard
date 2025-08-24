import React from 'react'
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer'
import { useLocation, useNavigate } from 'react-router-dom'
import AdminHeader from '../../ui/sidebar/online-training-header'
import { AddUserForm } from './components/addUserForm'

type Anchor = 'top' | 'left' | 'bottom' | 'right'

export default function SwipeableTemporaryDrawerAddUser({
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

      // setState({ ...state, [anchor]: open })
      const prevPath = location?.pathname.split('/').slice(0, -2).join('/')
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
  return (
    <div>
      <SwipeableDrawer
        anchor={'right'}
        open={state['right']}
        onClose={toggleDrawerClose('right', false)}
        onOpen={toggleDrawer('right', true)}
        ModalProps={{
          onBackdropClick: handleBackdropClick,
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
          <div className="  bg-white rounded-lg text-text ">
            <AddUserForm />
          </div>
        </div>
      </SwipeableDrawer>
    </div>
  )
}
