import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { useAppSelector } from '../../../../app/hooks'
import type { RootState } from '../../../../app/store'
import QuickLinks from './quick-links'
import { CircleCheckBig } from 'lucide-react'

import 'animate.css'
import { Progress } from '../../../ui/progress'
import NeedAction from './need-action'
import { useDashboardMyTrainingCountsQuery } from '../../../../app/services/dashboard'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

ChartJS.register(ArcElement, Tooltip, Legend)

const RequestOverview = () => {
  const { value: loginValue } = useAppSelector(
    (state: RootState) => state.login
  )
  // Inside your component
  const navigate = useNavigate()

  const handleNavigate = (statusType: string) => {
    navigate(`/admin/my-training?status_type=${statusType}`)
  }

  const { isFetching, isError, currentData } =
    useDashboardMyTrainingCountsQuery(
      new URLSearchParams({
        user_id: loginValue?.id?.toString() || '',
      }).toString(),
      {
        refetchOnMountOrArgChange: true,
      }
    )

  console.log({ isFetching, isError, currentData })

  const statusCount = useMemo(() => {
    const counts = currentData?.response?.courseStatusCounts?.value[0] || {
      in_progress_count: 0,
      completed_count: 0,
      expired_count: 0,
      pending_count: 0,
    }

    const totalCourses =
      Number(counts.in_progress_count) +
      Number(counts.completed_count) +
      Number(counts.expired_count) +
      Number(counts.pending_count)

    const compliancePercentage =
      totalCourses > 0 ? (counts.completed_count / totalCourses) * 100 : 0

    return {
      ...counts,
      compliancePercentage: compliancePercentage.toFixed(2), // Keeping 2 decimal places
    }
  }, [currentData?.response?.courseStatusCounts?.value])

  console.log(currentData?.response?.courseStatusCounts, { statusCount })
  // Extract additional data for NeedAction component
  const totalSeatsAvailable = useMemo(() => {
    return Number(
      currentData?.response?.totalSeatsAvailableCount?.[0]
        ?.total_seats_available || 0
    )
  }, [currentData?.response?.totalSeatsAvailableCount])

  const expiredCertificateCount = useMemo(() => {
    return Number(currentData?.response?.expiredCertificateCount || 0)
  }, [currentData?.response?.expiredCertificateCount])

  const filteredData = [
    { label: 'Pending', value: statusCount.pending_count, color: '#3b82f6' },
    {
      label: 'Completed',
      value: statusCount.completed_count,
      color: '#10b981',
    },
    {
      label: 'In-progress',
      value: statusCount.in_progress_count,
      color: '#f59e0b',
    },
    { label: 'Expired', value: statusCount.expired_count, color: '#ef4444' },
  ].filter((item) => item.value > 0) // Keep only non-zero counts

  // Sample data for the chart
  const chartData = {
    labels: filteredData.map((item) => item.label),
    datasets: [
      {
        data: filteredData.map((item) => item.value),
        backgroundColor: filteredData.map((item) => item.color),
        borderColor: filteredData.map((item) => item.color),
        borderWidth: 1,
        hoverOffset: 0,
      },
    ],
  }

  const chartOptions = {
    cutout: '50%',
    plugins: {
      legend: {
        display: false,
      },
      datalabels: {
        display: true,
        color: 'white',
        font: { weight: 'bold' as const },
        formatter: (value: any) => {
          const sum =
            +statusCount.pending_count +
            +statusCount.completed_count +
            +statusCount.in_progress_count +
            +statusCount.expired_count

          // let dataArr = ctx.chart.data.datasets[0].data
          // dataArr.map((data: any) => {
          //   sum += data
          // })

          // const percentage = ((+value * 100) / sum).toFixed(1) + '%'
          const percentage = Math.round((value / sum) * 100) + '%'
          return percentage
        },
      },
    },
    maintainAspectRatio: false,
  }

  // if (isFetching) return <p>Loading...</p>
  // if (isError) return <p>Error loading data.</p>

  return (
    <div className="flex flex-col items-center justify-center px-3 py-1">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {/* Left Column */}
        <div className="bg-white shadow-lg rounded-lg overflow-hidden animate__animated animate__fadeInRight">
          {/* My Compliance Section */}
          <div
            className="flex items-center p-4 gap-2 border-b border-gray-200"
            data-tour="compliance-progress"
          >
            <h2 className="md:text-base flex items-center gap-2 text-nowrap mt-2">
              <CircleCheckBig className="text-xs font-bold text-blue-500" />
              My Compliance
            </h2>
            <div className="relative w-full px-5">
              <Progress
                indicatorColor="bg-emerald-500"
                value={statusCount.compliancePercentage}
                className="h-4 rounded-lg mt-1"
              />
              <span
                className={`text-xs absolute right-[50%] top-1 ${statusCount.compliancePercentage < 50 ? 'text-emerald-500' : 'text-white'}`}
              >
                {Math.round(statusCount.compliancePercentage || 0)}%
              </span>
            </div>
          </div>

          {/* My Trainings Section */}
          <div className="p-4">
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-white"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                </svg>
              </div>
              <h2 className="text-lg font-bold">My Trainings</h2>
            </div>

            <div className="flex flex-col md:items-center md:flex-row ">
              {/* Training Status Boxes */}
              <div className="md:w-1/2" data-tour="training-status">
                <div className="grid grid-cols-4 md:grid-cols-2 gap-2">
                  <div onClick={() => handleNavigate('pending')}>
                    <div className="flex flex-col items-center justify-center xs:h-20 xs:min-w-16 lg:h-auto lg:w-auto bg-blue-500 text-white p-3 md:p-6 rounded-lg hover:shadow-lg transition duration-200 ease-in-out transform hover:-translate-y-1 cursor-pointer">
                      <span className="xs:text-xl md:text-3xl font-bold">
                        {statusCount.pending_count}
                      </span>
                      <span className="xs:text-xs md:text-sm mt-1 ">
                        Pending
                      </span>
                    </div>
                  </div>
                  <div onClick={() => handleNavigate('completed')}>
                    <div className="flex flex-col items-center justify-center xs:h-20 xs:min-w-16 lg:h-auto lg:w-auto bg-emerald-500 text-white p-3 md:p-6  rounded-lg hover:shadow-lg transition duration-200 ease-in-out transform hover:-translate-y-1 cursor-pointer">
                      <span className="xs:text-xl md:text-3xl font-bold">
                        {statusCount.completed_count}
                      </span>
                      <span className="xs:text-xs md:text-sm mt-1 ">
                        Completed
                      </span>
                    </div>
                  </div>
                  <div onClick={() => handleNavigate('in-progress')}>
                    <div className="flex flex-col items-center justify-center xs:h-20 xs:min-w-16 lg:h-auto lg:w-auto bg-amber-500 text-white p-3 md:p-6 rounded-lg hover:shadow-lg transition duration-200 ease-in-out transform hover:-translate-y-1 cursor-pointer">
                      <span className="xs:text-xl md:text-3xl font-bold">
                        {statusCount.in_progress_count}
                      </span>
                      <span className="xs:text-xs md:text-sm mt-1  text-nowrap">
                        In-progress
                      </span>
                    </div>
                  </div>
                  <div onClick={() => handleNavigate('expired')}>
                    <div className="flex flex-col items-center justify-center xs:h-20 xs:min-w-16 lg:h-auto lg:w-auto bg-red-500 text-white p-3 md:p-6  rounded-lg hover:shadow-lg transition duration-200 ease-in-out transform hover:-translate-y-1 cursor-pointer">
                      <span className="xs:text-xl md:text-3xl font-bold">
                        {statusCount.expired_count}
                      </span>
                      <span className="xs:text-xs md:text-sm mt-1 ">
                        Expired
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div className="md:w-1/2 h-[182px] items-center justify-center hidden md:flex ">
                <Doughnut data={chartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="bg-white shadow-lg rounded-lg overflow-hidden animate__animated animate__fadeInRight">
          {/* Need Action Section - Now passing the required data */}
          <NeedAction
            totalSeatsAvailable={totalSeatsAvailable}
            expiredCertificateCount={expiredCertificateCount}
            pendingCount={Number(statusCount.pending_count)}
            inProgressCount={Number(statusCount.in_progress_count)}
          />

          {/* Quick Links Section */}
          <QuickLinks />
        </div>
      </div>
    </div>
  )
}

export default RequestOverview
