import { createContext, useState, useContext, ReactNode } from 'react'

export type ProfileStateType = {
  percentage: number
}

export type ProfileStateContextType = {
  profileProviderState: ProfileStateType
  setProfileProviderState: React.Dispatch<
    React.SetStateAction<ProfileStateType>
  >
}

const initialState: ProfileStateType = {
  percentage: 0,
}

const StateContext = createContext<ProfileStateContextType | undefined>(
  undefined
)

export const ProfileStateProvider = ({ children }: { children: ReactNode }) => {
  const [profileProviderState, setProfileProviderState] = useState({
    ...initialState,
  })

  return (
    <StateContext.Provider
      value={{
        profileProviderState,
        setProfileProviderState,
      }}
    >
      {children}
    </StateContext.Provider>
  )
}

export const useProfileStateContext = () => {
  const context = useContext(StateContext)
  if (context === undefined) {
    throw new Error('useStateContext must be used within a StateProvider')
  }
  return context
}
