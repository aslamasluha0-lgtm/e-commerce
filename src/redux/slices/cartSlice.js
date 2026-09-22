import { createSlice } from '@reduxjs/toolkit'
import { storage, STORAGE_KEYS } from '@/utils/storage'

const initialState = {
  items: storage.get(STORAGE_KEYS.CART) || [],
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {

    addToCart: (state, action) => {
      const product = action.payload
      const quantityToAdd = Number(product.quantity) || 1
      const existingItem = state.items.find((item) => item.id === product.id)

      if (existingItem) {
        existingItem.quantity += quantityToAdd
      } else {
        state.items.push({ ...product, quantity: quantityToAdd })
      }

      storage.set(STORAGE_KEYS.CART, state.items)
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
      storage.set(STORAGE_KEYS.CART, state.items)
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload
      const item = state.items.find((item) => item.id === id)
      if (item) {
        item.quantity = quantity
        storage.set(STORAGE_KEYS.CART, state.items)
      }
    },
    clearCart: (state) => {
      state.items = []
      storage.set(STORAGE_KEYS.CART, state.items)
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions
export default cartSlice.reducer