import { createSlice } from '@reduxjs/toolkit'
import { storage, STORAGE_KEYS } from '@/utils/storage'


const initialState = {
  user: storage.get(STORAGE_KEYS.USER),
  token: storage.get(STORAGE_KEYS.TOKEN),
  isAuthenticated: !!storage.get(STORAGE_KEYS.TOKEN),
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload
      state.isAuthenticated = Boolean(state.token)
      state.error = null
      if (action.payload) {
        storage.set(STORAGE_KEYS.USER, action.payload)
      } else {
        storage.remove(STORAGE_KEYS.USER)
      }
    },
    setToken: (state, action) => {
      state.token = action.payload
      state.isAuthenticated = Boolean(state.token)
      if (action.payload) {
        storage.set(STORAGE_KEYS.TOKEN, action.payload)
      } else {
        storage.remove(STORAGE_KEYS.TOKEN)
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.error = null
      storage.remove(STORAGE_KEYS.TOKEN)
      storage.remove(STORAGE_KEYS.USER)
    },
  },
})

export const { setUser, setToken, setLoading, setError, logout } = authSlice.actions

export default authSlice.reducer