import axiosInstance from './api/axiosInstance'
import { API_ENDPOINTS } from './api/apiConstants'
import { storage, STORAGE_KEYS } from '@/utils/storage'

// This is a fake token for the demo backend. A real app would use JWT.
const generateToken = () => {
  return btoa(`${Date.now()}-${Math.random().toString(36).slice(2)}`)
}

const storeAuth = (token, user) => {
  storage.set(STORAGE_KEYS.TOKEN, token)
  storage.set(STORAGE_KEYS.USER, user)
}

export const authService = {
  login: async (credentials) => {
    const { data: users } = await axiosInstance.get(API_ENDPOINTS.USERS, {
      params: { email: credentials.email },
    })

    if (users.length === 0) {
      throw new Error('No account found with this email')
    }

    const user = users[0]

    if (user.password !== credentials.password) {
      throw new Error('Invalid password')
    }

    if (user.blocked) {
      throw new Error('Your account is blocked.')
    }

    const token = generateToken()
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone }
    storeAuth(token, safeUser)

    return { token, user: safeUser }
  },

  register: async ({ name, email, password }) => {
    const { data: existingUsers } = await axiosInstance.get(API_ENDPOINTS.USERS, {
      params: { email },
    })

    if (existingUsers.length > 0) {
      throw new Error('An account with this email already exists')
    }

    const newUser = {
      name,
      email,
      password,
      role: 'customer',
      blocked: false,
      createdAt: new Date().toISOString(),
    }

    const { data: created } = await axiosInstance.post(API_ENDPOINTS.USERS, newUser)
    const token = generateToken()
    const safeUser = { id: created.id, name: created.name, email: created.email, role: created.role }
    storeAuth(token, safeUser)

    return { token, user: safeUser }
  },

  logout: () => {
    storage.remove(STORAGE_KEYS.TOKEN)
    storage.remove(STORAGE_KEYS.USER)
  },

  getProfile: () => {
    return storage.get(STORAGE_KEYS.USER)
  },

  getStoredToken: () => {
    return storage.get(STORAGE_KEYS.TOKEN)
  },
}