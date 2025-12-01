"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getAssignmentsByRole, getSubmissionsByStudent } from "@/lib/mock-api"
import type { Assignment, Submission } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import Link from "next/link"
import { Loader2 } from "lucide-react"

export default function StudentAssignmentsPage() {
  const { user } = useAuth()
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      if (!user) return

      try {
        const [assignsData, subsData] = await Promise.all([
          getAssignmentsByRole("student", user.id),
          getSubmissionsByStudent(user.id),
        ])

        setAssignments(assignsData)
        setSubmissions(subsData)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user])

  const getHighestGrade = () => {
    const grades = submissions.map((s) => s.grade)
    return grades.length > 0 ? Math.max(...grades) : 0
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-blue-500">Activa</Badge>
      case "closed":
        return <Badge variant="secondary">Cerrada</Badge>
      case "archived":
        return <Badge variant="outline">Archivada</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getLastGradeForAssignment = (assignmentId: string) => {
    const sub = submissions.find((s) => s.assignmentId === assignmentId)
    return sub ? sub.grade : null
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Mis asignaciones</h1>
          <p className="text-muted-foreground mt-2">Visualiza y gestiona tus tareas de programación</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Asignaciones activas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{assignments.filter((a) => a.status === "active").length}</div>
              <p className="text-xs text-muted-foreground mt-1">tareas pendientes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Envíos realizados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{submissions.length}</div>
              <p className="text-xs text-muted-foreground mt-1">intentos totales</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Mejor calificación</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{getHighestGrade()}</div>
              <p className="text-xs text-muted-foreground mt-1">sobre 100 puntos</p>
            </CardContent>
          </Card>
        </div>

        {/* Assignments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de asignaciones</CardTitle>
            <CardDescription>Haz clic en "Ver detalles" para trabajar en una tarea</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Curso</TableHead>
                    <TableHead>Fecha límite</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Nota actual</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assignments.map((assignment) => {
                    const grade = getLastGradeForAssignment(assignment.id)
                    return (
                      <TableRow key={assignment.id}>
                        <TableCell className="font-medium">{assignment.title}</TableCell>
                        <TableCell>{assignment.course}</TableCell>
                        <TableCell>
                          {new Date(assignment.dueDate).toLocaleDateString("es-ES", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        <TableCell>{getStatusBadge(assignment.status)}</TableCell>
                        <TableCell>{grade !== null ? grade : "–"}</TableCell>
                        <TableCell className="text-right">
                          <Link href={`/student/assignments/${assignment.id}`}>
                            <Button variant="ghost" size="sm">
                              Ver detalles
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
