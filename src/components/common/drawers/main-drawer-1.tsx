import React from 'react'
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer'
import { useLocation, useNavigate } from 'react-router-dom'
import AdminHeader from '../../ui/sidebar/online-training-header'
import CertificateHeader from '../../admin/certificates/components/headers/certificate-header'
import { useMediaQuery } from '@material-ui/core'

type Anchor = 'top' | 'left' | 'bottom' | 'right'

export default function MainDrawer({
  isOpen = true,
  children,
  headerLogo,
  prev,
}: {
  isOpen: boolean
  children: React.ReactNode
  headerLogo: string
  prev?: string
}) {
  const location = useLocation()
  const navigate = useNavigate()

  const [state, setState] = React.useState({
    right: isOpen || true,
    isClosed: false,
  })
  const isSmallScreen = useMediaQuery('(max-width: 640px)')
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
      console.log({ ...state, [anchor]: open })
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
      const prevPath =
        prev || location?.pathname.split('/').slice(0, -1).join('/')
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
          keepMounted: true,
        }}
      >
        <div
          className={`slide-right-to-left slide-in ${state.isClosed && 'slide-out'} bg-black  rounded-xxl
            ${isSmallScreen ? 'w-full' : 'sm:w-[calc(100vw-180px)] lg:w-[calc(100vw-260px)]'}
            `}
        >
          {headerLogo == 'fa-solid fa-certificate' ? (
            <CertificateHeader
              path={location?.pathname}
              onClose={toggleDrawerClose('right', false)}
              headerLogo="fa-cart-shopping"
            />
          ) : (
            <AdminHeader
              path={location?.pathname}
              onClose={toggleDrawerClose('right', false)}
              headerLogo={headerLogo}
            />
          )}

          {/* <Link to={"/admin/orders/edit"}>
              <Button onClick={toggleDrawer("right", true)}>
                {"view edit"}
              </Button>
            </Link> */}
          {/* <div className="w-full space-y-2 bg-white rounded-md px-2"> */}
          <div className="  bg-white rounded-lg text-text ">{children}</div>
        </div>
      </SwipeableDrawer>
    </div>
  )
}
