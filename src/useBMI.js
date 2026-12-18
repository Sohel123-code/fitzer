import { createContext, useContext } from 'react'

export const BMIContext = createContext()

export const useBMI = () => {
  const context = useContext(BMIContext)
  if (!context) {
    throw new Error('useBMI must be used within a BMIProvider')
  }
  return context
}
