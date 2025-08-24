import GoogleAnalytics from './components/common/google-analytics'
import GoogleTag from './components/common/google-tag'
import ClarityTracker from './components/common/clarity-tracker'
import TawkTo from './components/common/tawk-to'
import { AppRouter } from './routes/app-router'
import './App.css'

export const App = () => {
  return (
    <>
      <GoogleAnalytics />
      <GoogleTag />
      <ClarityTracker />
      <TawkTo />
      <AppRouter />
    </>
  )
}
