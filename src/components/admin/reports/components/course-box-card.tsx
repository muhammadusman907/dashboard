import { FC, memo } from 'react'

type TData = {
  label: string
  value: number
}

const ReportBoxCard: FC<{ data: TData }> = ({ data }) => {
  return (
    <div className="w-full bg-white border-t-4 border-yellow-300 shadow-md p-4">
      <div className="text-black  text-3xl">{data.label}</div>
      <div className="text-blue-600 font-medium		 text-4xl mt-4 pb-2">
        {data.value}
      </div>
    </div>
  )
}

export default memo(ReportBoxCard)
