"use client"

import { useAuth } from "@/lib/auth-context"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { BookOpen, FileText, ShieldCheck, Database, Activity, Plus } from "lucide-react"

export function Sidebar() {
  const { role } = useAuth()
  const pathname = usePathname()

  const getMenuItems = () => {
    const items = {
      student: [
        { label: "Mis asignaciones", href: "/student/assignments", icon: BookOpen },
        { label: "Mis envíos", href: "/student/submissions", icon: FileText },
        { label: "Resumen", href: "/student/summary", icon: Activity },
      ],
      teacher: [
        { label: "Asignaciones", href: "/teacher/assignments", icon: BookOpen },
        { label: "Crear asignación", href: "/teacher/create-assignment", icon: Plus },
        { label: "Monitoreo de plagio", href: "/teacher/plagiarism", icon: ShieldCheck },
      ],
      admin: [
        { label: "Panel de auditoría", href: "/admin/audit", icon: Database },
        { label: "Exportar a LMS", href: "/admin/lms-export", icon: FileText },
      ],
    }

    return items[role as keyof typeof items] || []
  }

  const menuItems = getMenuItems()

  return (
    <aside className="w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground hidden md:block sticky top-16 h-[calc(100vh-64px)]">
      <nav className="space-y-1 p-4">
        {menuItems.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href
          return (
            <Link key={href} href={href}>
              <div
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 ease-in-out font-medium",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span>{label}</span>
              </div>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
