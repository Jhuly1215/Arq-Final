"use client"

import type React from "react"
import { createContext, useContext, useState } from "react"
import type { User, UserRole } from "./types"

interface AuthContextType {
  user: User | null
  role: UserRole
  setRole: (role: UserRole) => void
  login: (email: string, password: string, role: UserRole) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [role, setRole] = useState<UserRole>("student")
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const login = async (email: string, password: string, selectedRole: UserRole) => {
    // Mock login
    await new Promise((resolve) => setTimeout(resolve, 500))

    const mockUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1),
      email,
      role: selectedRole,
      university: "Universidad Técnica del Estado",
    }

    setUser(mockUser)
    setRole(selectedRole)
    setIsAuthenticated(true)
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
  }

  const changeRole = (newRole: UserRole) => {
    if (user) {
      setUser({ ...user, role: newRole })
      setRole(newRole)
    }
  }

  return (
    <AuthContext.Provider value={{ user, role, setRole: changeRole, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
