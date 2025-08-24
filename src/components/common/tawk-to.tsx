import { useEffect } from 'react'
import { useAppSelector } from '../../app/hooks'
import { RootState } from '../../app/store'

const TawkTo = () => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  useEffect(() => {
    if (document.getElementById('tawk-script')) return // prevent duplicate

    const s1 = document.createElement('script')
    s1.id = 'tawk-script'
    s1.async = true
    s1.src = 'https://embed.tawk.to/665db6f8981b6c564777f747/1hvf15eol'
    s1.charset = 'UTF-8'
    s1.setAttribute('crossorigin', '*')

    const s0 = document.getElementsByTagName('script')[0]
    s0.parentNode?.insertBefore(s1, s0)

    // Wait for Tawk to initialize, then set attributes
    const interval = setInterval(() => {
      const api = window.Tawk_API

      const name = loginValue?.full_name?.trim()
      const email = loginValue?.email?.trim()

      // Only continue if required fields are valid
      if (api && typeof api.setAttributes === 'function' && name && email) {
        const attributes: Record<string, any> = {
          name,
          email,
        }

        if (loginValue?.id) attributes['userId'] = loginValue.id
        if (loginValue?.user_name) attributes['Username'] = loginValue.user_name
        if (loginValue?.role) attributes['role'] = loginValue.role

        api.setAttributes(attributes, (error: unknown) => {
          if (error) console.error('Tawk setAttributes error:', error)
        })

        clearInterval(interval) // Stop checking once done
        clearTimeout(timeout)
      }
    }, 2000)

    const timeout = setTimeout(() => {
      clearInterval(interval)
      console.warn('Tawk.to: setAttributes timed out after 60s')
    }, 60000)

    return () => {
      // Optional: cleanup
      clearInterval(interval)
      clearTimeout(timeout)
      const existing = document.getElementById('tawk-script')
      if (existing) existing.remove()
    }
  }, [loginValue])

  return null
}

export default TawkTo
