import React from 'react'
// import SwipeableDrawer from '@material-ui/core/SwipeableDrawer'
// import { styled } from '@mui/material/styles'
import SwipeableDrawer from '@mui/material/SwipeableDrawer'
import { styled } from '@mui/material/styles'
import { useLocation, useNavigate } from 'react-router-dom'
import { useRoute } from '../hooks/use-previous-history'
import { useMediaQuery } from '@material-ui/core'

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
  const { previousRoute } = useRoute()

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

      const prevPath = prev || previousRoute
      setState({ ...state, [anchor]: true, isClosed: true })
      setTimeout(() => {
        setState({ ...state, [anchor]: open, isClosed: true })
        navigate(prevPath as string)
      }, 0)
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
          className={`slide-right-to-left transition-all duration-500 ease-in-out ${location.pathname !== previousRoute ? 'slide-in' : 'w-[calc(100vw-180px)]'}  
             ${isSmallScreen ? '!w-full' : 'sm:!w-full lg:w-[calc(100vw-260px)]'}
            ${state.isClosed && 'slide-out'}  rounded-xxl min-w-[320px] lg:max-w-[calc(100vw-260px)] `}
        >
          <HeaderComponent
            path={location?.pathname}
            onClose={toggleDrawerClose('right', false)}
            headerLogo={headerLogo}
          />
          <div className="rounded-lg ">{children}</div>
        </div>
      </SwipeableDrawer>
    </div>
  )
}
