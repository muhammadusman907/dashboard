import { createContext, useState, useContext, ReactNode } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { Resources } from '../course-table'

export type OnlineTrainingStateType = {
  currentTab: string
  trainingList: Resources[]
}

export type OnlineTrainingStateContextType = {
  onlineTrainingProviderState: OnlineTrainingStateType
  setOnlineTrainingProviderState: React.Dispatch<
    React.SetStateAction<OnlineTrainingStateType>
  >
}

const initialState: OnlineTrainingStateType = {
  currentTab: '',
  trainingList: [],
}

const StateContext = createContext<OnlineTrainingStateContextType | undefined>(
  undefined
)

export const CourseListStateProvider = ({
  children,
}: {
  children: ReactNode
}) => {
  const [onlineTrainingProviderState, setOnlineTrainingProviderState] =
    useState<OnlineTrainingStateType>(initialState)

  return (
    <StateContext.Provider
      value={{
        onlineTrainingProviderState,
        setOnlineTrainingProviderState,
      }}
    >
      <FormProvider {...useForm()}>{children}</FormProvider>
    </StateContext.Provider>
  )
}

export const useOnlineTrainingStateContext = () => {
  const context = useContext(StateContext)
  if (context === undefined) {
    throw new Error('useStateContext must be used within a StateProvider')
  }
  return context
}
