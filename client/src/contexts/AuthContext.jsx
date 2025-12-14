import React, { createContext, useState, useContext, useEffect } from 'react'
import { authService } from '../services/auth.service.js'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is logged in on mount
    const token = authService.getToken()
    const storedUser = authService.getUserFromStorage()
    
    if (token && storedUser) {
      setUser(storedUser)
    }
    
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      const result = await authService.login(email, password)
      if (result.success) {
        setUser(result.user)
        navigate('/dashboard')
        return { success: true }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const register = async (userData) => {
    try {
      const result = await authService.register(userData)
      if (result.success) {
        setUser(result.user)
        navigate('/dashboard')
        return { success: true }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    navigate('/login')
  }

  const updateProfile = async (userData) => {
    try {
      const result = await authService.updateProfile(userData)
      if (result.success) {
        setUser(result.user)
        return { success: true }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const updatePassword = async (currentPassword, newPassword) => {
    try {
      const result = await authService.updatePassword(currentPassword, newPassword)
      return { success: result.success }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    updatePassword,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}