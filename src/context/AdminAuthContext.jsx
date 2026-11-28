
import { createContext, useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { storage, STORAGE_KEYS } from '@/utils/storage'
import { adminAuthService } from '@/services/adminAuthService'

export const AdminAuthContext = createContext(null)


const getStoredAdmin = () => {
  const admin = storage.get(STORAGE_KEYS.ADMIN_USER)
  const user = storage.get(STORAGE_KEYS.USER)
  if (admin && admin.role === 'admin') {
    return admin
  }
  if (user && user.role === 'admin') {
    return { id: user.id, name: user.name, email: user.email, role: user.role }
  }
  return null
}

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(getStoredAdmin)
  const { user, isAuthenticated } = useSelector((state) => state.auth)

  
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

 
  const logout = () => {
    storage.remove(STORAGE_KEYS.ADMIN_USER)
    setAdminUser(null)
  }

  useEffect(() => {
    if (isAuthenticated && user && user.role === 'admin') {
      const session = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
      const needsUpdate =
        !adminUser ||
        adminUser.id !== session.id ||
        adminUser.email !== session.email ||
        adminUser.role !== session.role
      if (needsUpdate) {
        queueMicrotask(() => {
          setAdminUser(session)
          storage.set(STORAGE_KEYS.ADMIN_USER, session)
        })
      }
    } else if (!isAuthenticated && adminUser) {
      queueMicrotask(() => {
        setAdminUser(null)
      })
    }
  }, [isAuthenticated, user, adminUser])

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