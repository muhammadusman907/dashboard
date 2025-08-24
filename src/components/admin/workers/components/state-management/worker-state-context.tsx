import { createContext, useState, useContext, ReactNode, useMemo } from 'react'
import { IFindAllWorkers } from '../../../../../app/types'

export type WorkerStateType = {
  currentTab: string
  trainingList: IFindAllWorkers[]
  headers: string[]
  colIds: string[]
}

export type WorkerStateContextType = {
  workerProviderState: WorkerStateType
  setWorkerProviderState: React.Dispatch<React.SetStateAction<WorkerStateType>>
  getFilteredTrainingList: () => (
    | string
    | Date
    | number
    | boolean
    | undefined
  )[][]
}

const initialState: WorkerStateType = {
  currentTab: '',
  trainingList: [],
  headers: [
    'ID',
    'Name',
    'Email',
    'Location',
    'Worker Type',
    'Status',
    'Weekly Reminder',
    'Make Admin',
  ],
  colIds: [],
}

const StateContext = createContext<WorkerStateContextType | undefined>(
  undefined
)

export const WorkerListStateProvider = ({
  children,
}: {
  children: ReactNode
}) => {
  const [workerProviderState, setWorkerProviderState] =
    useState<WorkerStateType>(initialState)

  // Create a memoized filtered training list
  const getFilteredTrainingList = useMemo(() => {
    return () =>
      workerProviderState.trainingList.map((item) =>
        workerProviderState.colIds.map(
          (id) => item[id as keyof IFindAllWorkers]
        )
      )
  }, [workerProviderState.trainingList, workerProviderState.colIds])

  return (
    <StateContext.Provider
      value={{
        workerProviderState,
        setWorkerProviderState,
        getFilteredTrainingList,
      }}
    >
      {children}
    </StateContext.Provider>
  )
}

export const useWorkerStateContext = () => {
  const context = useContext(StateContext)
  if (context === undefined) {
    throw new Error(
      'useWorkerStateContext must be used within a WorkerListStateProvider'
    )
  }
  return context
}
