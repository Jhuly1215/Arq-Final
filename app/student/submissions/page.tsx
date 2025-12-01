"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getSubmissionsByStudent } from "@/lib/mock-api"
import type { Submission } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import { Loader2 } from "lucide-react"

export default function StudentSubmissionsPage() {
  const { user } = useAuth()
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      if (!user) return

      try {
        const data = await getSubmissionsByStudent(user.id)
        setSubmissions(data)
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Mis envíos</h1>
          <p className="text-muted-foreground mt-2">Historial completo de tus envíos de código</p>
        </div>

        {/* Submissions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de envíos</CardTitle>
            <CardDescription>Puedes ver todos tus envíos organizados por fecha</CardDescription>
          </CardHeader>
          <CardContent>
            {submissions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Aún no has realizado envíos</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asignación</TableHead>
                      <TableHead>Intento</TableHead>
                      <TableHead>Fecha de envío</TableHead>
                      <TableHead>Calificación</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Plagio</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {submissions.map((submission) => (
                      <TableRow key={submission.id}>
                        <TableCell className="font-medium">{submission.studentName}</TableCell>
                        <TableCell>#{submission.attemptNumber}</TableCell>
                        <TableCell>
                          {new Date(submission.submittedAt).toLocaleDateString("es-ES", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>
                        <TableCell className="font-bold">{submission.grade}</TableCell>
                        <TableCell>
                          <Badge className={submission.status === "passed" ? "bg-green-500" : "bg-red-500"}>
                            {submission.status === "passed" ? "Aprobado" : "Falló"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {submission.plagiarismPercentage > 0 ? (
                            <Badge variant={submission.plagiarismPercentage > 50 ? "destructive" : "secondary"}>
                              {submission.plagiarismPercentage}%
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">Limpio</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
