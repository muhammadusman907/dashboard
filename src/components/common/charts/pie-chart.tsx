import { FC, memo, useMemo } from 'react'
import { Pie } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'

type TCharData = {
  completed: number
  inProgress: number
  notStarted: number
}

ChartJS.register(ArcElement, Tooltip, Legend, ChartDataLabels)

const PieChart: FC<TCharData> = ({ completed, inProgress, notStarted }) => {
  const totalCourses = useMemo(
    () => completed + inProgress + notStarted,
    [completed, inProgress, notStarted]
  )
  const percentageCompleted = useMemo(
    () => ((completed / totalCourses) * 100).toFixed(2),
    [totalCourses]
  )

  const data = {
    labels: ['Completed', 'In Progress', 'Not Started'],
    datasets: [
      {
        data: [completed, inProgress, notStarted],
        backgroundColor: ['#ff6384', '#36a2eb', '#4bc0c0'],
        hoverBackgroundColor: ['#ff6384', '#36a2eb', '#4bc0c0'],
      },
    ],
  }

  const options = {
    plugins: {
      datalabels: {
        formatter: (value: number, context: any) => {
          const total = context.chart.data.datasets[0].data.reduce(
            (a: number, b: number) => a + b,
            0
          )
          const percentage = ((value / total) * 100).toFixed(2)
          return `${percentage}%`
        },
        color: '#fff',
      },
    },
    maintainAspectRatio: false,
  }

  return (
    <div className="bg-white border-t-4 border-yellow-300 shadow-md p-4 relative">
      <div className="flex justify-center items-center flex-col h-[200px]">
        <Pie data={data} options={options} />
        {totalCourses > 0 && (
          <p className="font-semibold">{percentageCompleted} %</p>
        )}
      </div>
    </div>
  )
}

export default memo(PieChart)
