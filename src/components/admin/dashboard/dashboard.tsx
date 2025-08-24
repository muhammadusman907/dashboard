import { FC, useEffect, useRef } from 'react'

// import Onboarding from './components/onboarding'
import RequestOverview from './components/request-overview'
import ActivityOverview from './components/activity-overview'
import WelcomeScreen from './components/welcome'
import Joyride, { Step, CallBackProps, STATUS } from 'react-joyride'
import { useAppSelector } from '../../../app/hooks'
import { RootState } from '../../../app/store'
import {
  ArrowRight,
  ArrowLeft,
  X,
  SkipForward,
  CheckCircle,
} from 'lucide-react'
import {
  useMarkTourAsSeenMutation,
  useGetWorkerProfileQuery,
  useGetUserQuery,
} from '../../../app/services/api'
import { useLocation } from 'react-router-dom'
import { useTour } from './state-mangement/tour-button'
interface HomeProps {}

const AdminDashboard: FC<HomeProps> = () => {
  const { stepIndex, setStepIndex } = useTour()
  const { tourRunning, setTourRunning } = useTour()
  const location = useLocation()
  const { value: loginValue }: any = useAppSelector(
    (state: RootState) => state.login
  )
  const { currentData: userData, refetch }: any = location.pathname.includes(
    '/admin'
  )
    ? useGetUserQuery(loginValue?.id, { refetchOnMountOrArgChange: true })
    : useGetWorkerProfileQuery(loginValue?.id, {
        refetchOnMountOrArgChange: true,
      })

  // Use a ref to prevent multiple increments in the same cycle
  const startButtonClickedRef = useRef(false)

  const steps: Step[] = [
    {
      target: 'body',
      placement: 'center',
      disableBeacon: true,
      hideCloseButton: true,
      spotlightClicks: false,
      content: (
        <div className="text-center px-4 ">
          <h2 className="text-2xl font-semibold text-slate-800">
            👋 Welcome to Your Admin Dashboard
          </h2>
          <p className="text-base text-slate-600 mb-2">
            Hi{' '}
            <span className="font-medium text-slate-700">
              {loginValue?.full_name}
            </span>
            , here you can manage training, monitor progress, and stay
            organized.
          </p>
          <p className="text-sm text-slate-500">
            Let&#39;s take a quick tour to get you started.
          </p>

          <button
            onClick={() => {
              startButtonClickedRef.current = true
              // Force set to the first actual tour step
              setStepIndex(1)
            }}
            className="mt-5 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-lg shadow-sm transition"
          >
            🚀 Start Tour
          </button>
        </div>
      ),
    },
    {
      target: '[data-tour="compliance-progress"]',
      content:
        'Track your overall compliance progress here. Stay on top of your training deadlines.',
      placement: 'bottom',
    },
    {
      target: '[data-tour="training-status"]',
      content:
        'Your trainings are categorized as Pending, Completed, In-progress, or Expired. Click any box to view or resume trainings.',
      placement: 'bottom',
    },
    {
      target: '[data-tour="need-action"]',
      content:
        'Quick alerts for your attention. Take immediate action on tasks like assigning available seats, renewing expired certificates, or resuming incomplete trainings all directly from here.',
      placement: 'top',
    },
    {
      target: '[data-tour="quick-links"]',
      content:
        'Use these shortcuts to manage employees, add courses, view orders, and access your library or certificates.',
      placement: 'bottom',
    },
    {
      target: '[data-tour="employee-progress"]',
      content:
        'Track how each employee is performing. You can monitor progress by scrolling through the list.',
      placement: 'top',
    },
    {
      target: '[data-tour="activity-log"]',
      content:
        'Get real-time updates on training activities. See when courses are started or completed.',
      placement: 'left',
    },
    {
      target: '[data-tour="search-bar"]',
      content:
        'Looking for a specific training? Use this search to quickly find your purchased courses or explore new ones available for purchase.',
      placement: 'bottom',
    },
    {
      target: '[data-tour="navigation-panel"]',
      content:
        'Navigate through all key sections from here. Everything from reports to employee records is one click away.',
      placement: 'right',
    },
    {
      target: '[data-tour="support-info"]',
      content: 'Need assistance? Contact support anytime via email or phone.',
      placement: 'top',
    },
  ]

  const [markTourAsSeen] = useMarkTourAsSeenMutation()
  const handleJoyrideCallback = async (data: CallBackProps) => {
    const { status, type, action, index } = data

    // Prevent step increment if we just clicked the Start Tour button
    if (startButtonClickedRef.current) {
      console.log('Start button was clicked, preventing auto-increment')
      startButtonClickedRef.current = false
      return
    }

    console.log('Tour callback:', { index, action, type, status })

    if (type === 'step:after') {
      if (action === 'next') {
        setStepIndex((prev: number) => prev + 1)
      } else if (action === 'prev') {
        setStepIndex((prev: number) => prev - 1)
      }
    }

    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      setTourRunning(false)
      setStepIndex(0) // Reset to the beginning

      if (!loginValue?.has_seen_tour && loginValue?.id) {
        try {
          await markTourAsSeen(loginValue.id)
        } catch (error) {
          console.error('Failed to mark tour as seen', error)
        }
      }
    }
  }

  // Handle tour initialization
  useEffect(() => {
    if (userData && !userData?.response?.main?.has_seen_tour) {
      setStepIndex(0) // Always start at welcome screen
      setTourRunning(true)
      refetch()
    } else {
      setTourRunning(false)
    }
  }, [location.pathname, userData?.response?.main?.has_seen_tour])

  // Create a separate component for the "Start Tour" button to isolate its behavior
  const StartTourButton = () => (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        startButtonClickedRef.current = true

        // We need to force the tour to start at step 1 immediately
        setStepIndex(1)

        // Force a small delay to ensure state updates
        setTimeout(() => {
          startButtonClickedRef.current = false
        }, 100)
      }}
      className="mt-5 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2 rounded-lg shadow-sm transition"
    >
      🚀 Start Tour
    </button>
  )

  // Replace the button in the first step
  const stepsWithCustomButton = [...steps]
  stepsWithCustomButton[0] = {
    ...steps[0],
    content: (
      <div className="text-center px-4 ">
        <h2 className="text-2xl font-semibold text-slate-800">
          👋 Welcome to Your Admin Dashboard
        </h2>
        <p className="text-base text-slate-600 mb-2">
          Hi{' '}
          <span className="font-medium text-slate-700">
            {loginValue?.full_name}
          </span>
          , here you can manage training, monitor progress, and stay organized.
        </p>
        <p className="text-sm text-slate-500">
          Let&#39;s take a quick tour to get you started.
        </p>

        <StartTourButton />
      </div>
    ),
  }

  return (
    <>
      <Joyride
        stepIndex={stepIndex}
        run={tourRunning}
        steps={stepsWithCustomButton}
        continuous
        scrollToFirstStep
        showSkipButton
        disableOverlayClose
        disableCloseOnEsc={false}
        debug={true} // Enable debug mode to see what's happening
        floaterProps={{
          disableAnimation: false,
          styles: {
            arrow: {
              length: 10,
              spread: 16,
            },
          },
        }}
        styles={{
          options: {
            zIndex: 9999,
            primaryColor: '#2563eb', // blue-600
            textColor: '#1e293b', // slate-800
            backgroundColor: '#f9fafb', // light gray
            arrowColor: '#f9fafb',
            overlayColor: 'rgba(30, 41, 59, 0.6)', // dark overlay
            spotlightShadow: '0 0 20px rgba(0,0,0,0.3)',
            beaconSize: 38,
          },
          spotlight: {
            borderRadius: 12,
          },
          tooltip: {
            borderRadius: 12,
            boxShadow: '0 6px 30px rgba(0, 0, 0, 0.1)',
            padding: '20px',
            fontSize: '15px',
            lineHeight: '1.6',
          },
          tooltipContainer: {
            textAlign: 'left',
          },
          tooltipTitle: {
            fontSize: '20px',
            fontWeight: 700,
            marginBottom: '10px',
          },
          tooltipContent: {
            fontSize: '16px',
            color: '#475569', // slate-600
            marginBottom: '16px',
          },
          buttonClose: {
            color: '#9ca3af',
            fontSize: '18px',
            top: '8px',
            right: '8px',
            width: '14px',
            height: '14px',
            borderRadius: '9999px',
            // backgroundColor: "#f3f4f6",
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          },
          buttonBack: {
            marginRight: 12,
            color: '#334155',
            fontSize: '14px',
            fontWeight: 500,
            padding: '8px 14px',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.2s ease',
          },
          buttonNext: {
            backgroundColor: '#2563eb',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            border: 'none',
            boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
            transition: 'all 0.2s ease',
          },
          buttonSkip: {
            color: '#64748b',
            fontSize: '14px',
            fontWeight: 500,
            padding: '6px 12px',
            borderRadius: '6px',
            backgroundColor: 'transparent',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          },
        }}
        locale={{
          back: (
            <>
              <ArrowLeft size={16} />
              Previous
            </>
          ),
          close: <X size={16} />,
          last: (
            <>
              Finish <CheckCircle size={16} />
            </>
          ),
          next: (
            <>
              Next <ArrowRight size={16} />
            </>
          ),
          skip: (
            <>
              <SkipForward size={16} />
              Skip
            </>
          ),
        }}
        callback={handleJoyrideCallback}
      />
      <WelcomeScreen />
      <RequestOverview />
      <ActivityOverview />
    </>
  )
}

export default AdminDashboard
