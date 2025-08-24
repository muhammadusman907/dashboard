// Constants
const HIDDEN_ACTIONS_KEY = 'hidden-need-actions'

// Types
export interface HiddenActionsState {
  hiddenActionIds: number[]
  userId: string | number
}

const isValidHiddenActionsState = (data: any): data is HiddenActionsState => {
  return (
    typeof data === 'object' &&
    Array.isArray(data.hiddenActionIds) &&
    (typeof data.userId === 'string' || typeof data.userId === 'number')
  )
}

// Get hidden actions from localStorage
export const getHiddenActions = (userId: string | number): number[] => {
  try {
    const storedData = localStorage.getItem(HIDDEN_ACTIONS_KEY)
    if (!storedData) return []

    const parsedData: HiddenActionsState = JSON.parse(storedData)

    // Only return hidden actions for the current user
    if (
      isValidHiddenActionsState(parsedData) &&
      parsedData.userId.toString() === userId.toString()
    ) {
      return parsedData.hiddenActionIds
    }

    return []
  } catch (error) {
    console.error('Error retrieving hidden actions:', error)
    return []
  }
}

// Save hidden action to localStorage
export const hideAction = (actionId: number, userId: string | number): void => {
  try {
    const currentHiddenActions = getHiddenActions(userId)

    // Only add if not already hidden
    if (!currentHiddenActions.includes(actionId)) {
      const updatedHiddenActions = [...currentHiddenActions, actionId]

      const dataToStore: HiddenActionsState = {
        hiddenActionIds: updatedHiddenActions,
        userId,
      }

      localStorage.setItem(HIDDEN_ACTIONS_KEY, JSON.stringify(dataToStore))
    }
  } catch (error) {
    console.error('Error hiding action:', error)
  }
}

// Clear hidden actions (can be called on logout)
export const clearHiddenActions = (): void => {
  localStorage.removeItem(HIDDEN_ACTIONS_KEY)
}
