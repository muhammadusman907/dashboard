import React, { createContext, useContext, useState, ReactNode } from 'react'

// Extend the context type
interface TourContextType {
  tourRunning: boolean
  setTourRunning: (state: boolean) => void
  stepIndex: number
  setStepIndex: React.Dispatch<React.SetStateAction<number>>
}

// Create context
const TourContext = createContext<TourContextType | undefined>(undefined)

// Provider component
interface TourProviderProps {
  children: ReactNode
}

export const TourProvider: React.FC<TourProviderProps> = ({ children }) => {
  const [tourRunning, setIsTourRunning] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)

  const setTourRunning = (state: boolean) => {
    setIsTourRunning(state)
  }

  return (
    <TourContext.Provider
      value={{ tourRunning, setTourRunning, stepIndex, setStepIndex }}
    >
      {children}
    </TourContext.Provider>
  )
}

// Hook
export const useTour = (): TourContextType => {
  const context = useContext(TourContext)
  if (!context) {
    throw new Error('useTour must be used within a TourProvider')
  }
  return context
}
