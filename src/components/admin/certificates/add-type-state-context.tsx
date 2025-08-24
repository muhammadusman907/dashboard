import {
  createContext,
  useState,
  useRef,
  useContext,
  ReactNode,
  RefObject,
} from 'react'
import { useForm, FormProvider } from 'react-hook-form'

export type AddCertificateStateType = {
  name: string
  submitButtonRef: RefObject<HTMLButtonElement>
  isSubmitting: boolean
}

export type AddCertificateStateContextType = {
  addCertificateTypeProviderState: AddCertificateStateType
  setAddCertificateTypeProviderState: React.Dispatch<
    React.SetStateAction<AddCertificateStateType>
  >
}

const initialState: AddCertificateStateType = {
  name: '',
  submitButtonRef: { current: null },
  isSubmitting: false,
}

const StateContext = createContext<AddCertificateStateContextType | undefined>(
  undefined
)

export const AddCertificateStateProvider = ({
  children,
}: {
  children: ReactNode
}) => {
  const [addCertificateTypeProviderState, setAddCertificateTypeProviderState] =
    useState({
      ...initialState,
      submitButtonRef: useRef<HTMLButtonElement>(null),
    })

  return (
    <StateContext.Provider
      value={{
        addCertificateTypeProviderState,
        setAddCertificateTypeProviderState,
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
