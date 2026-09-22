import { useSelector, useDispatch } from 'react-redux'
import { setUser, setToken, setLoading, setError, logout as clearAuthState } from '@/redux/slices/authSlice'
import { authService } from '@/services/authService'

const getErrorMessage = (error, fallback) => {
  return error.response?.data?.message || error.message || fallback
}

export const useAuth = () => {
  const dispatch = useDispatch()
  const { user, token, isAuthenticated, loading, error } = useSelector((state) => state.auth)

  const login = async (credentials) => {
    dispatch(setLoading(true))
    try {
      const response = await authService.login(credentials)
      dispatch(setToken(response.token))
      dispatch(setUser(response.user))
      return response
    } catch (error) {
      dispatch(setError(getErrorMessage(error, 'Login failed')))
      throw error
    } finally {
      dispatch(setLoading(false))
    }
  }

  const register = async (userData) => {
    dispatch(setLoading(true))
    try {
      const response = await authService.register(userData)
      dispatch(setToken(response.token))
      dispatch(setUser(response.user))
      return response
    } catch (error) {
      dispatch(setError(getErrorMessage(error, 'Registration failed')))
      throw error
    } finally {
      dispatch(setLoading(false))
    }
  }

  const logout = () => {
    authService.logout()
    dispatch(clearAuthState())
  }

  return {
    user,
    token,
    isAuthenticated,
    loading,
    error,
    login,
    register,
    logout,
  }
}