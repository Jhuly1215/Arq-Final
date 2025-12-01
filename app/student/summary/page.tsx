"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getAssignmentsByRole, getSubmissionsByStudent } from "@/lib/mock-api"
import type { Assignment, Submission } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import { Loader2 } from "lucide-react"

export default function StudentSummaryPage() {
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

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  const totalAssignments = assignments.length
  const activeAssignments = assignments.filter((a) => a.status === "active").length
  const completedAssignments = submissions.filter((s) => s.status === "passed").length
  const averageGrade =
    submissions.length > 0 ? Math.round(submissions.reduce((a, b) => a + b.grade, 0) / submissions.length) : 0

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Mi resumen académico</h1>
          <p className="text-muted-foreground mt-2">Estadísticas de tu desempeño en el curso</p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total de asignaciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalAssignments}</div>
              <p className="text-xs text-muted-foreground mt-2">en todo el curso</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Asignaciones activas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-500">{activeAssignments}</div>
              <p className="text-xs text-muted-foreground mt-2">pendientes de entregar</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Aprobadas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-500">{completedAssignments}</div>
              <p className="text-xs text-muted-foreground mt-2">con nota aprobatoria</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Promedio general</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{averageGrade}</div>
              <p className="text-xs text-muted-foreground mt-2">sobre 100 puntos</p>
            </CardContent>
          </Card>
        </div>

        {/* Assignment Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Estado por asignación</CardTitle>
            <CardDescription>Desglose de tu progreso en cada tarea</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {assignments.map((assignment) => {
                const submissionsForAssignment = submissions.filter((s) => s.assignmentId === assignment.id)
                const bestGrade =
                  submissionsForAssignment.length > 0 ? Math.max(...submissionsForAssignment.map((s) => s.grade)) : null
                const isPassed = bestGrade !== null && bestGrade >= 60

                return (
                  <div key={assignment.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{assignment.title}</p>
                      <p className="text-sm text-muted-foreground">{assignment.course}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {bestGrade !== null && (
                        <>
                          <div className="text-right">
                            <p className="font-bold text-lg">{bestGrade}</p>
                            <p className="text-xs text-muted-foreground">
                              {submissionsForAssignment.length} intento(s)
                            </p>
                          </div>
                          <Badge className={isPassed ? "bg-green-500" : "bg-red-500"}>
                            {isPassed ? "Aprobado" : "Por mejorar"}
                          </Badge>
                        </>
                      )}
                      {bestGrade === null && <Badge variant="outline">Por entregar</Badge>}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
