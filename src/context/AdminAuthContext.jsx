/* eslint-disable react-refresh/only-export-components -- This file intentionally exports both the context and its provider together to keep the feature easy to read. */
import { createContext, useState } from 'react'
import { storage, STORAGE_KEYS } from '@/utils/storage'
import { adminAuthService } from '@/services/adminAuthService'

export const AdminAuthContext = createContext(null)

// Read the stored admin from localStorage, but only if they are actually an admin.
const getStoredAdmin = () => {
  const admin = storage.get(STORAGE_KEYS.ADMIN_USER)
  return admin && admin.role === 'admin' ? admin : null
}

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(getStoredAdmin)

  // Log in as an admin, save the session, and update state.
  const login = async (credentials) => {
    const admin = await adminAuthService.login(credentials)
    const session = {
      id: admin.id,
      name: admin.name || admin.username || admin.email,
      email: admin.email,
      role: admin.role,
    }
    storage.set(STORAGE_KEYS.ADMIN_USER, session)
    setAdminUser(session)
    return session
  }

  // Clear the admin session and log out.
  const logout = () => {
    storage.remove(STORAGE_KEYS.ADMIN_USER)
    setAdminUser(null)
  }

  const value = {
    adminUser,
    isAuthenticated: Boolean(adminUser),
    login,
    logout,
  }

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  )
}