import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

type CloseButtonProps = {
  setState: React.Dispatch<React.SetStateAction<{ right: boolean }>>
  state: { right: boolean }
}

const CloseButton: React.FC<CloseButtonProps> = ({ setState, state }) => {
  const location = useLocation()
  const navigate = useNavigate()

  const handleClick = (
    event: React.MouseEvent<HTMLAnchorElement, MouseEvent> | React.KeyboardEvent
  ) => {
    if (
      (event.type === 'keydown' &&
        (event as React.KeyboardEvent).key === 'Tab') ||
      (event as React.KeyboardEvent).key === 'Shift'
    ) {
      return
    }

    setState({ ...state, right: false })

    const prevPath = location.pathname.split('/').slice(0, -1).join('/')
    navigate(prevPath)
  }

  return <a onClick={handleClick}>CLOSE</a>
}

export default CloseButton
