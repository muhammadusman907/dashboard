import TeamTasks from './team-tasks'
import LatestActivities from './latest-activities'

const ActivityOverview = () => {
  return (
    <div className="px-3 py-2 pb-20 animate__animated animate__fadeInLeft">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Team Task / Employee Progress as a separate card */}
        <div className="bg-white shadow-md rounded-lg p-4">
          <TeamTasks />
        </div>

        {/* Latest Activities / Activity Log as a separate card */}
        <div className="bg-white shadow-md rounded-lg p-4">
          <LatestActivities />
        </div>
      </div>
      {/* Help line centered at the bottom */}
      <div
        data-tour="support-info"
        className="text-center mt-4 text-gray-600 text-sm font-semibold"
      >
        Need Help? Write us at{' '}
        <a
          href="mailto:info@hazwoper-osha.com"
          className="text-blue-500 hover:underline"
        >
          info@hazwoper-osha.com
        </a>{' '}
        or Call us @{' '}
        <a href="tel:1-866-429-6724" className="text-blue-500 hover:underline">
          1-866-429-6724
        </a>
      </div>
    </div>
  )
}

export default ActivityOverview
