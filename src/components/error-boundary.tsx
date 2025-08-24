import { Component, ErrorInfo, ReactNode } from 'react'
import { RefreshCw, Home, HelpCircle, ChevronRight, Info } from 'lucide-react'
import HAZLOGO from '../assets/haz_logo.webp'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(_: Error): State {
    // Update state so the next render will show the fallback UI.
    console.error(_)
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // You can also log the error to an error reporting service
    console.error('Uncaught error:', error, errorInfo)
  }
  render() {
    if (this.state.hasError) {
      const appName = 'Hazwoper'
      const logo = HAZLOGO

      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
          {/* Header */}
          <header className="bg-white border-b border-gray-200 py-4 px-6">
            <div className="max-w-6xl mx-auto flex items-center">
              <div className="flex items-center">
                <img
                  src={logo || '/placeholder.svg'}
                  alt={`${appName} logo`}
                  className="h-10 w-auto"
                />
                {/* <span className="ml-3 text-xl font-semibold text-gray-800">{appName}</span> */}
              </div>
            </div>
          </header>

          {/* Main content */}
          <main className="flex-grow flex items-center justify-center px-4 py-12">
            <div className="max-w-3xl w-full mx-auto">
              <div className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
                {/* Error message section */}
                <div className="p-8 md:p-10">
                  <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
                    <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 bg-blue-50 rounded-full mx-auto md:mx-0">
                      <Info className="h-8 w-8 text-blue-600" />
                    </div>

                    <div className="flex-grow text-center md:text-left">
                      <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                        Something went wrong
                      </h1>
                      <p className="text-gray-600 mb-6">
                        We&apos;re experiencing some technical difficulties. Our
                        team has been notified and is working to fix the issue.
                      </p>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <button
                          onClick={() => window.location.reload()}
                          className="inline-flex items-center justify-center px-5 py-2.5 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Refresh page
                        </button>

                        <button
                          onClick={() => (window.location.href = '/')}
                          className="inline-flex items-center justify-center px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                        >
                          <Home className="h-4 w-4 mr-2" />
                          Return to home
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Help section */}
                <div className="bg-gray-50 border-t border-gray-200 p-6 md:p-8">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                      <HelpCircle className="h-5 w-5 text-gray-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-2">
                        Troubleshooting steps
                      </h3>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-center gap-2">
                          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
                          <span>Check your internet connection</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
                          <span>Clear your browser cache and cookies</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
                          <span>Try using a different browser</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
                          <span>
                            If the problem persists, please try again later
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Support information */}
              <div className="mt-6 text-center">
                <p className="text-sm text-gray-500">
                  Need help?{' '}
                  <a
                    href="#"
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Contact support
                  </a>{' '}
                  or email{' '}
                  <a
                    href="mailto:support@example.com"
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    support@example.com
                  </a>
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  Error ID:{' '}
                  {Math.random().toString(36).substring(2, 10).toUpperCase()}
                </p>
              </div>
            </div>
          </main>

          {/* Footer */}
          <footer className="bg-white border-t border-gray-200 py-4 px-6">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between text-sm text-gray-500">
                <div className="mb-2 md:mb-0">
                  © {new Date().getFullYear()} {appName}. All rights reserved.
                </div>
                <div className="flex gap-4">
                  <a href="#" className="hover:text-gray-700">
                    Privacy Policy
                  </a>
                  <a href="#" className="hover:text-gray-700">
                    Terms of Service
                  </a>
                  <a href="#" className="hover:text-gray-700">
                    Help Center
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
