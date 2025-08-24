import { useMemo } from 'react'
import { useDashboardTeamTasksQuery } from '../../../../app/services/dashboard'
import { useAppSelector } from '../../../../app/hooks'
import type { RootState } from '../../../../app/store'
import { Progress } from '../../../ui/progress'
import { UserCircle } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../ui/tooltip'
import { ScrollArea } from '../../../ui/scroll-area'

const TeamTasks = () => {
  // Get logged-in user's ID
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  // Fetch API data
  const { currentData, isLoading, isError } = useDashboardTeamTasksQuery(
    new URLSearchParams({
      user_id: loginValue?.id?.toString(),
    }).toString(),
    {
      refetchOnMountOrArgChange: true,
    }
  )

  // Memoize API response
  const teamTasksData = useMemo(() => {
    return Array.isArray(currentData?.response) ? currentData.response : []
  }, [currentData?.response])

  // Use sample data if API returns empty
  const displayData = teamTasksData.length > 0 ? teamTasksData : []

  return (
    <div>
      <div className="flex items-center mb-4">
        <UserCircle className="h-8 w-8 text-blue-500 mr-2" />
        <h3 className="text-lg font-bold">Employee Progress</h3>
      </div>

      {/* Handle Loading State */}
      {isLoading && <div>Loading...</div>}

      {/* Handle Error State */}
      {isError && <div className="text-red-500">Failed to fetch data!</div>}

      {/* Render Employee Progress */}
      <div
        className="space-y-3 max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        data-tour="employee-progress"
      >
        {displayData.length ? (
          displayData.map((employee, index) => (
            <div key={employee.id || index} className="flex items-center">
              {/* Employee Name - Fixed width */}
              <TooltipProvider delayDuration={1000}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="text-sm font-medium text-gray-700 w-32 mr-2 line-clamp-2 cursor-default">
                      {employee.full_name}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="text-sm text-wrap border-2 border-white z-50">
                    <ScrollArea>
                      <p className="max-w-52 !text-wrap">
                        {employee.full_name}
                      </p>
                    </ScrollArea>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              {/* Progress Bar - Takes remaining space */}
              <div className="flex-1 relative">
                <Progress
                  value={employee.avg_completion_percentage}
                  className="h-4 bg-gray-200"
                  indicatorColor="bg-emerald-500"
                />
                <span
                  className={`text-xs absolute right-[50%] top-0 ${employee.avg_completion_percentage < 50 ? 'text-emerald-500' : 'text-white'}`}
                >
                  {employee.avg_completion_percentage}%
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="">
            <h3 className="text-gray-500 text-sm">
              No employee progress found.
            </h3>
            {/* <Button className="bg-indigo-500 gap-2 p-4"  onClick={ () => navigate("/admin/employees/add")} ><UserPlus className="h-5 w-5 text-white" /> Add Employee</Button> */}
          </div>
        )}
      </div>
    </div>
  )
}

export default TeamTasks
