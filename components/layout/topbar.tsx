"use client"

import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { UserRole } from "@/lib/types"
import { LogOut, User, Settings } from "lucide-react"

export function Topbar() {
  const { user, role, setRole, logout } = useAuth()

  const handleRoleChange = (newRole: string) => {
    setRole(newRole as UserRole)
  }

  return (
    <div className="border-b border-border bg-background sticky top-0 z-40">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        {/* Left side - Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-blue-600 text-primary-foreground font-bold text-sm">
            F
          </div>
          <div className="hidden sm:flex flex-col">
            <span className="font-bold text-sm md:text-base text-foreground">Frog AutoGrader</span>
            <span className="text-xs text-muted-foreground">Universidad</span>
          </div>
        </div>

        {/* Right side - Role selector and User menu */}
        <div className="flex items-center gap-3 md:gap-4">
          {user && (
            <>
              {/* Role Selector - Hidden on mobile */}
              <div className="hidden md:flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Rol:</span>
                <Select value={role} onValueChange={handleRoleChange}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Estudiante</SelectItem>
                    <SelectItem value="teacher">Profesor</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full h-9 w-9">
                    <User className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      <p className="text-xs font-medium text-primary mt-1">
                        {role === "student" ? "Estudiante" : role === "teacher" ? "Profesor" : "Administrador"}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  {/* Mobile role selector - Visible on mobile only */}
                  <div className="md:hidden px-2 py-1.5 space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">Cambiar rol:</p>
                    <Select value={role} onValueChange={handleRoleChange}>
                      <SelectTrigger className="h-8 w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Estudiante</SelectItem>
                        <SelectItem value="teacher">Profesor</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <DropdownMenuSeparator className="md:hidden" />

                  <DropdownMenuItem className="text-xs">
                    <Settings className="mr-2 h-3 w-3" />
                    Configuración
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-3 w-3" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
