import React from 'react'
// import { styled } from '@mui/material/styles'
import { useLocation, useNavigate } from 'react-router-dom'
import { useRoute } from '../hooks/use-previous-history'
// import { useMediaQuery } from '@mui/material'
// import "./style.css"
type Anchor = 'top' | 'left' | 'bottom' | 'right'

type HeaderProps = {
  path: string
  onClose: (event: React.KeyboardEvent | React.MouseEvent) => void
  headerLogo: string | React.ReactElement
  headingText: string
}

type MainDrawerCustomHeaderProps = {
  isOpen?: boolean
  prev?: string
  HeaderComponent: React.ComponentType<HeaderProps>
  headerLogo: string | React.ReactElement
  children: React.ReactNode
  headingText: string
}
export default function CustomHeader({
  isOpen = false,
  HeaderComponent,
  headingText,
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

  //   const isSmallScreen = useMediaQuery('(max-width: 640px)')

  //   const toggleDrawer =
  //     (anchor: Anchor, open: boolean) =>
  //     (event: React.KeyboardEvent | React.MouseEvent) => {
  //       if (
  //         event &&
  //         event.type === 'keydown' &&
  //         ((event as React.KeyboardEvent).key === 'Tab' ||
  //           (event as React.KeyboardEvent).key === 'Shift')
  //       ) {
  //         return
  //       }
  //       console.log({ ...state, [anchor]: open })
  //       setState({ ...state, [anchor]: open })
  //     }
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
      }, 1000)
    }
  //   const handleBackdropClick = (event: any) => {
  //     // Prevent closing on backdrop click
  //     event.stopPropagation()
  //   }
  //   const handleClose = (_: any) => {
  //     if (_?.reason === 'backdropClick')
  //       return handleBackdropClick(_.event) // Call your custom handler
  //     // Close the drawer
  //     else return toggleDrawerClose('right', false)
  //   }

  //   const StyledDrawerPaper = styled('div')(() => ({
  //     // borderTopLeftRadius: isSmallScreen ? '0px' : '30px', // Remove rounding for small screens
  //     // borderBottomLeftRadius: isSmallScreen ? '0px' : '30px', // Remove rounding for small screens
  //     height: '100%',
  //     transform: 'none !important',
  //   }))

  return (
    <div>
      <div>
        <HeaderComponent
          path={location?.pathname}
          onClose={toggleDrawerClose('right', false)}
          headerLogo={headerLogo}
          headingText={headingText}
        />
        <div className="bg-gray-100 rounded-lg text-text pt-3 pb-1  md:px-5">
          {children}
        </div>
      </div>
    </div>
  )
}
