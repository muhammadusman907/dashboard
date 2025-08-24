import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { User } from '../../app/types'

const initialState: { value: User } = {
  value: <User>{},
}

const UserSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    user: (state: { value: User }, action: PayloadAction<User>) => {
      state.value = action.payload
      console.log('Setting USer', action.payload)
    },
  },
})

export const { user } = UserSlice.actions
export default UserSlice.reducer
