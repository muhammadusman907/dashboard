import { useEffect } from 'react'

export const VITE_GTM_ID = import.meta.env.VITE_GTM_ID || 'GTM-XXXXXXXXXX'

const GoogleTag = () => {
  useEffect(() => {
    // Inject main GTM script
    const script = document.createElement('script')
    script.innerHTML = `
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
      new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      })(window,document,'script','dataLayer','${VITE_GTM_ID}');
    `
    document.head.appendChild(script)

    // Inject <noscript> iframe
    const noScript = document.createElement('noscript')
    noScript.innerHTML = `
      <iframe src="https://www.googletagmanager.com/ns.html?id=${VITE_GTM_ID}"
        height="0" width="0" style="display:none;visibility:hidden"></iframe>
    `
    document.body.appendChild(noScript)
  }, [])

  return null
}

export default GoogleTag
