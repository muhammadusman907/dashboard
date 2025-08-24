import { useEffect } from 'react'

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? match[2] : null
}

const ClarityTracker = () => {
  useEffect(() => {
    const userId = getCookie('_hazwoper_cart') || '0'

    if (window.clarity && typeof window.clarity === 'function') {
      window.clarity('identify', userId)
    } else {
      console.warn('Clarity not loaded yet.')
    }
  }, [])

  return null
}

export default ClarityTracker
