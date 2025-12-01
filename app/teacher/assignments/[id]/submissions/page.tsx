"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { getAssignmentDetails, getSubmissionsByAssignment, getSubmissionDetails } from "@/lib/mock-api"
import type { Assignment, Submission } from "@/lib/types"
import Link from "next/link"
import { Loader2, ChevronLeft, Eye } from "lucide-react"

export default function TeacherSubmissionsPage() {
  const { id } = useParams()
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [assignData, subsData] = await Promise.all([
          getAssignmentDetails(id as string),
          getSubmissionsByAssignment(id as string),
        ])

        setAssignment(assignData)
        setSubmissions(subsData)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      loadData()
    }
  }, [id])

  const filteredSubmissions =
    statusFilter === "all" ? submissions : submissions.filter((s) => s.status === statusFilter)

  const handleViewDetails = async (submission: Submission) => {
    const details = await getSubmissionDetails(submission.id)
    if (details) {
      setSelectedSubmission(details)
      setDialogOpen(true)
    }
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

  if (!assignment) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Asignación no encontrada</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Link href="/teacher/assignments">
            <Button variant="ghost" size="sm" className="mb-4">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Envíos: {assignment.title}</h1>
          <p className="text-muted-foreground mt-2">{assignment.course}</p>
        </div>

        {/* Assignment Info Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Fecha límite</p>
                <p className="font-medium mt-1">{new Date(assignment.dueDate).toLocaleDateString("es-ES")}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de envíos</p>
                <p className="font-medium mt-1">{submissions.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Aprobados</p>
                <p className="font-medium mt-1 text-green-600">
                  {submissions.filter((s) => s.status === "passed").length}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fallidos</p>
                <p className="font-medium mt-1 text-red-600">
                  {submissions.filter((s) => s.status === "failed").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filter */}
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="passed">Aprobados</SelectItem>
              <SelectItem value="failed">Fallidos</SelectItem>
              <SelectItem value="pending">Pendientes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Submissions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Envíos de estudiantes</CardTitle>
            <CardDescription>Revisa y gestiona los envíos de código</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredSubmissions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No hay envíos para mostrar</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Estudiante</TableHead>
                      <TableHead>Intento</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Nota</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Plagio</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubmissions.map((submission) => (
                      <TableRow key={submission.id}>
                        <TableCell className="font-medium">{submission.studentName}</TableCell>
                        <TableCell>#{submission.attemptNumber}</TableCell>
                        <TableCell>
                          {new Date(submission.submittedAt).toLocaleDateString("es-ES", {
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
                            <span className="text-sm text-muted-foreground">Limpio</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => handleViewDetails(submission)}>
                            <Eye className="h-4 w-4" />
                          </Button>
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

      {/* Submission Details Dialog */}
      {selectedSubmission && (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Detalles del envío</DialogTitle>
              <DialogDescription>
                {selectedSubmission.studentName} - Intento #{selectedSubmission.attemptNumber}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {/* Code */}
              <div>
                <p className="text-sm font-medium mb-2">Código enviado</p>
                <Textarea value={selectedSubmission.code} readOnly className="font-mono text-xs min-h-48" />
              </div>

              {/* Grade and Status */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Calificación</p>
                  <p className="text-xl font-bold mt-1">{selectedSubmission.grade}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Estado</p>
                  <Badge
                    className={selectedSubmission.status === "passed" ? "bg-green-500" : "bg-red-500"}
                    className="mt-1"
                  >
                    {selectedSubmission.status === "passed" ? "Aprobado" : "Falló"}
                  </Badge>
                </div>
              </div>

              {/* Test Results */}
              <div>
                <p className="text-sm font-medium mb-2">Resultados de tests</p>
                <div className="space-y-2">
                  {selectedSubmission.testResults.map((result) => (
                    <div key={result.testId} className="p-2 bg-accent rounded text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{result.testName}</span>
                        <Badge className={result.passed ? "bg-green-500" : "bg-red-500"}>
                          {result.passed ? "Pasó" : "Falló"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{result.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  )
}
