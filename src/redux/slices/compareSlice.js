import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  items: [],
  maxItems: 4,
}

const compareSlice = createSlice({
  name: 'compare',
  initialState,
  reducers: {
    addToCompare: (state, action) => {
      if (state.items.length >= state.maxItems) return

      const alreadyAdded = state.items.find((item) => item.id === action.payload.id)
      if (alreadyAdded) return

      state.items.push(action.payload)
    },
    removeFromCompare: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
  },
})

export const { addToCompare, removeFromCompare } = compareSlice.actions
export default compareSlice.reducer