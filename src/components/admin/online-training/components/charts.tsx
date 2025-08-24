import {
  Bar,
  BarChart,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useCourseanalyticsQuery } from '../../../../app/services/courses'
import { useAppSelector } from '../../../../app/hooks'
import { RootState } from '../../../../app/store'
import { useOnlineTrainingStateContext } from './state-management/online-training-state-context'
import { useEffect } from 'react'

type OverviewType = {
  pageName: string
  disable?: boolean
}

export function Overview(props: OverviewType) {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )

  const { setOnlineTrainingProviderState } = useOnlineTrainingStateContext()

  // const [filterType, setFilterType] = useState('yearly')

  // Fetch data with user_id and filterType
  const { currentData, isLoading }: any = useCourseanalyticsQuery(
    new URLSearchParams({
      user_id: loginValue?.id?.toString(),
      // type: filterType, // Include the filterType (yearly, monthly, daily) in the payload
    }).toString(),
    {
      refetchOnMountOrArgChange: true,
    }
  )

  useEffect(() => {
    if (props.pageName) {
      setOnlineTrainingProviderState((prev) => ({
        ...prev,
        currentTab: props.pageName,
      }))
    }
  }, [props.pageName])

  return (
    <div className="p-6 flex gap-4 flex-col md:flex-row">
      <div className="p-4 w-full md:w-1/2 border border-border rounded-md flex flex-col justify-end items-end gap-4">
        <div className="flex justify-between items-center w-full">
          <div className="font-medium">Worker Assigned Courses</div>
          {/* <Select
            value={filterType}
            onValueChange={(value) => {
              setFilterType(value) // Update filter type when the user selects a new option
            }}
          >
            <SelectTrigger className="h-8 w-fit">
              <SelectValue placeholder={filterType} />
            </SelectTrigger>
            <SelectContent side="top">
              {['Yearly', 'Monthly', 'Daily'].map((option) => (
                <SelectItem key={option} value={option.toLowerCase()}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select> */}

          <div className="flex items-center space-x-2">
            {/* <select
              title="pagination"
              value={filterType}
              className="border rounded-sm p-1"
              onChange={(value) => {
                setFilterType(value.target.value) // Update filter type when the user selects a new option
              }}
            >
              {['Yearly', 'Monthly', 'Daily'].map((option) => (
                <option key={option} value={option.toLowerCase()}>
                  {option}
                </option>
              ))}
            </select> */}

            <p className="font-medium">{new Date().getFullYear()}</p>
          </div>
        </div>

        {currentData?.response?.data && !isLoading ? (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={
                currentData.response.data
                  ? (currentData.response.data as any)
                  : []
              }
            >
              <XAxis
                dataKey="enroll_date"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                scale="linear"
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                content={<CustomTooltip />}
              />
              <Legend verticalAlign="bottom" content={<CustomLegend />} />
              <ReferenceLine y={0} stroke="#000" />
              <Bar
                dataKey="total_not_started"
                fill="#E23636"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="total_progress"
                fill="#edb95e"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="total_completed"
                fill="#82dd55"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full text-2xl text-center flex flex-col gap-2">
            <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
            Loading...
          </div>
        )}
      </div>
    </div>
  )
}

const CustomLegend = ({ payload }: any) => {
  if (payload && payload.length) {
    return (
      <div className="custom-legend rounded-md text-black p-4">
        <div className="flex gap-4 items-center justify-center w-full my-2">
          {payload?.map((item: any, index: number) => (
            <div className="cursor-pointer text-xs" key={index}>
              <i
                className={`fa-solid fa-circle  text-[${item?.payload?.fill}]`}
                style={{ color: item?.payload?.fill }}
              ></i>{' '}
              {item?.dataKey?.replace('total', '')?.replaceAll('_', ' ')}
            </div>
          ))}
        </div>
      </div>
    )
  }
  return null
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip w-44  text-sm  bg-primary rounded-md text-black p-4">
        <div className="font-bold">Date: {label}</div>
        <p className="label">{`Not Started : ${payload[0]?.value}`}</p>
        <p className="label">{`Pending : ${payload[1]?.value}`}</p>
        <p className="label">{`Inprogress : ${payload[2]?.value}`}</p>
      </div>
    )
  }
  return null
}
