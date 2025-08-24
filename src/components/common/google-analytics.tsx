import { useEffect } from 'react'
import { GA_TRACKING_ID, AW_TRACKING_ID } from '../utils/gtag'

const GoogleAnalytics = () => {
  useEffect(() => {
    if (typeof window.gtag === 'function') return

    // Create and append the gtag.js script
    const gtagScript = document.createElement('script')
    gtagScript.async = true
    gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`
    document.head.appendChild(gtagScript)

    // Create and append the inline gtag init script
    const inlineScript = document.createElement('script')
    inlineScript.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){ dataLayer.push(arguments); }
      gtag('js', new Date());
      gtag('config', '${GA_TRACKING_ID}');
      gtag('config', '${AW_TRACKING_ID}');
    `
    document.head.appendChild(inlineScript)

    // Declare gtag globally for manual event calls
    window.gtag = (...args: any[]) => {
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push(args)
    }

    // Cleanup on unmount
    return () => {
      document.head.removeChild(gtagScript)
      document.head.removeChild(inlineScript)
    }
  }, [])

  return null
}

export default GoogleAnalytics
