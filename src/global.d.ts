export {}

declare global {
  interface Window {
    gtag: (...args: any[]) => void
    dataLayer: any[]
    clarity: (event: string, userId: string) => void

    Tawk_API?: {
      setAttributes: (
        attrs: Record<string, any>,
        callback?: (error: unknown) => void
      ) => void
    }
  }
}
