import { useMemo } from 'react'
import { useDashboardLatestActivitiesQuery } from '../../../../app/services/dashboard'
import type { RootState } from '../../../../app/store'
import { useAppSelector } from '../../../../app/hooks'
import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

const LatestActivities = () => {
  // Get logged-in user's ID
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  // Fetch API data
  const { currentData } = useDashboardLatestActivitiesQuery(loginValue?.id || 0)

  // Memoize API response
  const latestActivitiesData = useMemo(() => {
    return Array.isArray(currentData?.response?.ehsNotificationsData)
      ? currentData.response.ehsNotificationsData
      : []
  }, [currentData?.response?.ehsNotificationsData])

  // Use sample data if API returns empty
  const displayData =
    latestActivitiesData.length > 0 ? latestActivitiesData : []

  // Helper function to determine icon based on message content
  const getActivityIcon = (message: string, status?: string) => {
    if (status) {
      if (status === 'completed')
        return <CheckCircle className="h-4 w-4 text-emerald-500" />
      if (status === 'failed')
        return <XCircle className="h-4 w-4 text-red-500" />
      if (status === 'started')
        return <AlertCircle className="h-4 w-4 text-blue-500" />
    }

    if (message.includes('completed'))
      return <CheckCircle className="h-4 w-4 text-emerald-500" />
    if (message.includes('failed'))
      return <XCircle className="h-4 w-4 text-red-500" />
    if (message.includes('started'))
      return <AlertCircle className="h-4 w-4 text-blue-500" />

    return <Clock className="h-4 w-4 text-gray-500" />
  }

  // Format date to match the design
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return `${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} · ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
  }

  return (
    <div>
      <div className="flex items-center mb-4">
        <Clock className="h-8 w-8 text-blue-500 mr-2" />
        <h3 className="text-lg font-bold">Activity Log</h3>
      </div>

      <div
        className="max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        data-tour="activity-log"
      >
        {displayData.length > 0 ? (
          <div className="space-y-1">
            {displayData.map((activity, index) => (
              <div
                key={activity.id || index}
                className="flex items-start bg-gray-100 p-3 rounded"
              >
                <div className="mt-1 mr-3">
                  {getActivityIcon(activity.message, activity.status)}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">{activity.message}</p>
                  <p className="text-xs text-gray-500 ">
                    {activity.created_at
                      ? formatDate(activity.created_at.toString())
                      : 'Invalid date'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No activities available.</p>
        )}
      </div>
    </div>
  )
}

export default LatestActivities
