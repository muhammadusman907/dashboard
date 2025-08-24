import { PayloadAction, createSlice } from '@reduxjs/toolkit'
import { UserModule } from '../types'

// Define a type for the slice state
interface LayoutState {
  module_data: UserModule[] | null
  admin_module: UserModule[] | null
}
// Define the initial state using that type
const initialState: LayoutState = {
  module_data: null,
  admin_module: null,
}

export const moduleLayoutSlice = createSlice({
  name: 'module',
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setModules: (state, action: PayloadAction<any>) => {
      state.module_data = action.payload
    },
    setAdminModules: (state, action: PayloadAction<any>) => {
      state.admin_module = action.payload
    },
  },
})

export const { setModules, setAdminModules } = moduleLayoutSlice.actions

// Other code such as selectors can use the imported `RootState` type

export default moduleLayoutSlice.reducer
