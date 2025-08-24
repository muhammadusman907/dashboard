// import {
//   createContext,
//   useState,
//   useRef,
//   useContext,
//   ReactNode,
//   RefObject,
// } from 'react'
// import { useForm, FormProvider } from 'react-hook-form'

// export type AddLocationStateType = {
//   name: string
//   submitButtonRef: RefObject<HTMLButtonElement>
//   isSubmitting: boolean
// }

// export type FetchStateType = {
//   fetchInProgress: boolean // Tracks fetch status
//   fetchError: string | null // Holds any fetch errors
//   setFetchInProgress: (inProgress: boolean) => void // Setter for fetch progress
//   setFetchError: (error: string | null) => void // Setter for fetch error
//   refetch: any // Refetch function (loosely typed as any)
//   setRefetch: (refetchFn: any) => void // Setter for refetch function
// }

// export type AddLocationStateContextType = {
//   addLocationTypeProviderState: AddLocationStateType
//   setAddLocationTypeProviderState: React.Dispatch<
//     React.SetStateAction<AddLocationStateType>
//   >
//   fetchState: FetchStateType // Fetch-related state management
// }

// const initialState: AddLocationStateType = {
//   name: '',
//   submitButtonRef: { current: null },
//   isSubmitting: false,
// }

// const StateContext = createContext<AddLocationStateContextType | undefined>(
//   undefined
// )

// export const AddLocationStateProvider = ({
//   children,
// }: {
//   children: ReactNode
// }) => {
//   const [addLocationTypeProviderState, setAddLocationTypeProviderState] =
//     useState({
//       ...initialState,
//       submitButtonRef: useRef<HTMLButtonElement>(null),
//     })

//   // Fetch state management
//   const [fetchInProgress, setFetchInProgress] = useState(false)
//   const [fetchError, setFetchError] = useState<string | null>(null)
//   const [refetch, setRefetch] = useState<any>(() => {})

//   const fetchState: FetchStateType = {
//     fetchInProgress,
//     fetchError,
//     setFetchInProgress,
//     setFetchError,
//     refetch,
//     setRefetch,
//   }

//   return (
//     <StateContext.Provider
//       value={{
//         addLocationTypeProviderState,
//         setAddLocationTypeProviderState,
//         fetchState, // Provide fetch-related state globally
//       }}
//     >
//       <FormProvider {...useForm()}>{children}</FormProvider>
//     </StateContext.Provider>
//   )
// }

// export const useStateContext = () => {
//   const context = useContext(StateContext)
//   if (context === undefined) {
//     throw new Error('useStateContext must be used within a StateProvider')
//   }
//   return context
// }

import {
  createContext,
  useState,
  useRef,
  useContext,
  ReactNode,
  RefObject,
} from 'react'
import { useForm, FormProvider } from 'react-hook-form'

export type AddLocationStateType = {
  name: string
  submitButtonRef: RefObject<HTMLButtonElement>
  isSubmitting: boolean
  selectedPosition: Record<string, any> | null
}

export type FetchStateType = {
  fetchInProgress: boolean // Tracks fetch status
  fetchError: string | null // Holds any fetch errors
  setFetchInProgress: (inProgress: boolean) => void // Setter for fetch progress
  setFetchError: (error: string | null) => void // Setter for fetch error
  refetch: any // Refetch function (loosely typed as any)
  setRefetch: (refetchFn: any) => void // Setter for refetch function
}

export type SinglePositionStateType = {
  selectedPosition: Record<string, any> | null // Holds the selected position
  setSelectedPosition: (position: Record<string, any> | null) => void // Setter for selected position
}

export type AddLocationStateContextType = {
  addLocationTypeProviderState: AddLocationStateType
  setAddLocationTypeProviderState: React.Dispatch<
    React.SetStateAction<AddLocationStateType>
  >
  fetchState: FetchStateType // Fetch-related state management
  singlePositionState: SinglePositionStateType // Single position-related state management
}

const initialState: AddLocationStateType = {
  name: '',
  submitButtonRef: { current: null },
  isSubmitting: false,
  selectedPosition: {},
}

const StateContext = createContext<AddLocationStateContextType | undefined>(
  undefined
)

export const AddLocationStateProvider = ({
  children,
}: {
  children: ReactNode
}) => {
  const [addLocationTypeProviderState, setAddLocationTypeProviderState] =
    useState({
      ...initialState,
      submitButtonRef: useRef<HTMLButtonElement>(null),
    })

  // Fetch state management
  const [fetchInProgress, setFetchInProgress] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [refetch, setRefetch] = useState<any>(() => {})

  const fetchState: FetchStateType = {
    fetchInProgress,
    fetchError,
    setFetchInProgress,
    setFetchError,
    refetch,
    setRefetch,
  }

  // Single position state management
  const [selectedPosition, setSelectedPosition] = useState<Record<
    string,
    any
  > | null>(null)

  const singlePositionState: SinglePositionStateType = {
    selectedPosition,
    setSelectedPosition,
  }

  return (
    <StateContext.Provider
      value={{
        addLocationTypeProviderState,
        setAddLocationTypeProviderState,
        fetchState, // Provide fetch-related state globally
        singlePositionState, // Provide single position-related state globally
      }}
    >
      <FormProvider {...useForm()}>{children}</FormProvider>
    </StateContext.Provider>
  )
}

export const useStateContext = () => {
  const context = useContext(StateContext)
  if (context === undefined) {
    throw new Error('useStateContext must be used within a StateProvider')
  }
  return context
}
