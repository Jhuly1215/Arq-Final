"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getSubmissionsByAssignment, getAssignmentsByRole } from "@/lib/mock-api"
import type { Assignment, Submission } from "@/lib/types"
import { Loader2 } from "lucide-react"

export default function TeacherPlagiarismPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [suspiciousSubmissions, setSuspiciousSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAssignment, setSelectedAssignment] = useState<string>("")
  const [minPercentage, setMinPercentage] = useState("50")
  const [selectedDetail, setSelectedDetail] = useState<Submission | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getAssignmentsByRole("teacher")
        setAssignments(data)
        if (data.length > 0) {
          setSelectedAssignment(data[0].id)
        }
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  useEffect(() => {
    const loadSubmissions = async () => {
      if (!selectedAssignment) return

      try {
        const subs = await getSubmissionsByAssignment(selectedAssignment)
        const suspicious = subs
          .filter((s) => s.plagiarismPercentage >= Number.parseInt(minPercentage))
          .sort((a, b) => b.plagiarismPercentage - a.plagiarismPercentage)

        setSuspiciousSubmissions(suspicious)
      } catch (error) {
        console.error("Error loading submissions:", error)
      }
    }

    loadSubmissions()
  }, [selectedAssignment, minPercentage])

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    )
  }

  const maxPlagiarism =
    suspiciousSubmissions.length > 0 ? Math.max(...suspiciousSubmissions.map((s) => s.plagiarismPercentage)) : 0
  const totalWithSuspicion = suspiciousSubmissions.length

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Monitoreo de plagio</h1>
          <p className="text-muted-foreground mt-2">Detecta y analiza similitudes entre envíos</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Asignaciones con plagio</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{assignments.filter((a) => a.status === "active").length}</div>
              <p className="text-xs text-muted-foreground mt-1">con envíos sospechosos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total sospechosos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalWithSuspicion}</div>
              <p className="text-xs text-muted-foreground mt-1">envíos con similitud detectada</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Mayor similitud</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{maxPlagiarism}%</div>
              <p className="text-xs text-muted-foreground mt-1">porcentaje máximo encontrado</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <Select value={selectedAssignment} onValueChange={setSelectedAssignment}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Selecciona asignación" />
            </SelectTrigger>
            <SelectContent>
              {assignments.map((assignment) => (
                <SelectItem key={assignment.id} value={assignment.id}>
                  {assignment.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={minPercentage} onValueChange={setMinPercentage}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Similitud mínima" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Todas</SelectItem>
              <SelectItem value="25">Más de 25%</SelectItem>
              <SelectItem value="50">Más de 50%</SelectItem>
              <SelectItem value="75">Más de 75%</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Suspicious Submissions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Envíos sospechosos</CardTitle>
            <CardDescription>Ordena por similitud para revisar primero los casos más graves</CardDescription>
          </CardHeader>
          <CardContent>
            {suspiciousSubmissions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No hay envíos sospechosos en esta búsqueda</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asignación</TableHead>
                      <TableHead>Estudiante</TableHead>
                      <TableHead>Intento</TableHead>
                      <TableHead>Similitud</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {suspiciousSubmissions.map((submission) => (
                      <TableRow key={submission.id}>
                        <TableCell className="font-medium text-sm">Asignación</TableCell>
                        <TableCell>{submission.studentName}</TableCell>
                        <TableCell>#{submission.attemptNumber}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              submission.plagiarismPercentage > 75
                                ? "bg-red-500"
                                : submission.plagiarismPercentage > 50
                                  ? "bg-orange-500"
                                  : "bg-yellow-500"
                            }
                          >
                            {submission.plagiarismPercentage}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={submission.status === "passed" ? "bg-green-500" : "bg-red-500"}>
                            {submission.status === "passed" ? "Aprobado" : "Falló"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(submission.submittedAt).toLocaleDateString("es-ES", {
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedDetail(submission)}>
                            Ver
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

      {/* Plagiarism Detail Dialog */}
      {selectedDetail && (
        <Dialog open={!!selectedDetail} onOpenChange={() => setSelectedDetail(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Detalle de plagio</DialogTitle>
              <DialogDescription>
                {selectedDetail.studentName} - Similitud: {selectedDetail.plagiarismPercentage}%
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {selectedDetail.plagiarismDetails && selectedDetail.plagiarismDetails.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-3">Coincidencias detectadas</p>
                  <div className="space-y-3">
                    {selectedDetail.plagiarismDetails.map((detail) => (
                      <div key={detail.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{detail.matchingStudent}</p>
                            <p className="text-xs text-muted-foreground">ID: {detail.matchingSubmissionId}</p>
                          </div>
                          <Badge className="bg-red-500">{detail.percentage}% coincidencia</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm font-medium mb-2">Notas para el profesor</p>
                <p className="text-xs text-muted-foreground">
                  Revisión manual recomendada. Verifica si el código es similar debido a material compartido en clase o
                  si es un caso genuino de plagio.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  )
}
