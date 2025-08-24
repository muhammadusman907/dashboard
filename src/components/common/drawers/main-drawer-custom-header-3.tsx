import React from 'react'
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer'
import { styled } from '@mui/material/styles'
import { useLocation, useNavigate } from 'react-router-dom'
import { useRoute } from '../hooks/use-previous-history'

type Anchor = 'top' | 'left' | 'bottom' | 'right'

type HeaderProps = {
  path: string
  onClose: (event: React.KeyboardEvent | React.MouseEvent) => void
  headerLogo: string
}

type MainDrawerCustomHeaderProps = {
  isOpen?: boolean
  prev?: string
  HeaderComponent: React.ComponentType<HeaderProps>
  headerLogo: string
  children: React.ReactNode
}
export default function MainDrawerCustomHeader2({
  isOpen = false,
  HeaderComponent,
  headerLogo,
  children,
  prev,
}: MainDrawerCustomHeaderProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { previousRoute, routeBeforeActivity } = useRoute()

  const [state, setState] = React.useState({
    right: isOpen || true,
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
      const prevPath = prev || routeBeforeActivity || previousRoute

      console.log({ prevPath, previousRoute })
      setState({ ...state, [anchor]: true, isClosed: true })
      setTimeout(() => {
        setState({ ...state, [anchor]: open, isClosed: true })
        navigate(prevPath as string)
      }, 1000)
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
    else return toggleDrawerClose('right', false)
  }

  const StyledDrawerPaper = styled('div')(() => ({
    borderTopLeftRadius: '20px', // Rounded top-left corner
    borderBottomLeftRadius: '20px', // Rounded top-left corner
    height: '100%', // Ensure the drawer occupies full height
    transform: 'none !important',
  }))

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
        PaperProps={{
          component: StyledDrawerPaper, // Apply the styled component to the drawer paper
        }}
      >
        <div
          className={`slide-right-to-left ${location.pathname !== previousRoute ? 'slide-in' : 'w-[calc(100vw-180px)]'}   ${state.isClosed && 'slide-out'}  rounded-xxl`}
        >
          <HeaderComponent
            path={location?.pathname}
            onClose={toggleDrawerClose('right', false)}
            headerLogo={headerLogo}
          />
          <div className="">{children}</div>
        </div>
      </SwipeableDrawer>
    </div>
  )
}
