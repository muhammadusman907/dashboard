import { createContext, useState, useContext, ReactNode } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import {
  IGetCertificateTypes,
  IGetHazwoperCertificateTypes,
} from '../../../../../app/types'
// import { Resources } from '../course-table'

export type CertificatesStateType = {
  currentTab: string
  trainingList: IGetCertificateTypes[]
}
export type HazwoperCertificatesStateType = {
  currentTab: string
  trainingList: IGetHazwoperCertificateTypes[]
}

export type CertificatesStateContextType = {
  certificatesProviderState: CertificatesStateType
  setCertificatesProviderState: React.Dispatch<
    React.SetStateAction<CertificatesStateType>
  >
}

const initialState: CertificatesStateType = {
  currentTab: '',
  trainingList: [],
}

const StateContext = createContext<CertificatesStateContextType | undefined>(
  undefined
)

export const CertificatesListStateProvider = ({
  children,
}: {
  children: ReactNode
}) => {
  const [certificatesProviderState, setCertificatesProviderState] =
    useState<CertificatesStateType>(initialState)

  return (
    <StateContext.Provider
      value={{
        certificatesProviderState,
        setCertificatesProviderState,
      }}
    >
      <FormProvider {...useForm()}>{children}</FormProvider>
    </StateContext.Provider>
  )
}

export const useCertificatesStateContext = () => {
  const context = useContext(StateContext)
  console.log({ context })
  if (context === undefined) {
    throw new Error('useStateContext must be used within a StateProvider')
  }
  return context
}
