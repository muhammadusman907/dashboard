import { createContext, useState, useContext, ReactNode } from 'react'
import { useForm, FormProvider } from 'react-hook-form'

export type ReportActivityStateType = {
  course: {
    userName: string
    courseName: string
    certificate: string
    startDate: string
    endDate: string
    completionPercentage: number
    status: string
  }
}

export type ReportActivityStateContextType = {
  reportActivityContext: ReportActivityStateType
  setReportActivityContext: React.Dispatch<
    React.SetStateAction<ReportActivityStateType>
  >
}

const initialState: ReportActivityStateType = {
  course: {
    userName: '',
    courseName: '',
    certificate: '',
    startDate: '',
    endDate: '',
    completionPercentage: 0,
    status: '',
  },
}

const StateContext = createContext<ReportActivityStateContextType | undefined>(
  undefined
)

export const ReportActivityStateProvider = ({
  children,
}: {
  children: ReactNode
}) => {
  const [reportActivityContext, setReportActivityContext] =
    useState(initialState)

  return (
    <StateContext.Provider
      value={{
        reportActivityContext,
        setReportActivityContext,
      }}
    >
      <FormProvider {...useForm()}>{children}</FormProvider>
    </StateContext.Provider>
  )
}

export const useReportActivityStateContext = () => {
  const context = useContext(StateContext)
  if (context === undefined) {
    throw new Error('useStateContext must be used within a StateProvider')
  }
  return context
}
