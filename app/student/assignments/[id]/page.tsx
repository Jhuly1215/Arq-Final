"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getAssignmentDetails, submitCode, getSubmissionsByAssignment } from "@/lib/mock-api"
import type { Assignment, Submission } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import Link from "next/link"
import { AlertCircle, Check, X, Loader2, ChevronLeft } from "lucide-react"

export default function AssignmentDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [code, setCode] = useState("")
  const [language, setLanguage] = useState("python")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [lastSubmission, setLastSubmission] = useState<Submission | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [assignData, subsData] = await Promise.all([
          getAssignmentDetails(id as string),
          getSubmissionsByAssignment(id as string),
        ])

        setAssignment(assignData)
        setSubmissions(subsData)

        const userSubs = subsData.filter((s) => s.studentId === user?.id)
        if (userSubs.length > 0) {
          setLastSubmission(userSubs[userSubs.length - 1])
          setCode(userSubs[userSubs.length - 1].code)
        }
      } finally {
        setLoading(false)
      }
    }

    if (id && user) {
      loadData()
    }
  }, [id, user])

  const handleSubmit = async () => {
    if (!code.trim() || !user || !assignment) return

    setSubmitting(true)
    try {
      const newSubmission = await submitCode(assignment.id, user.id, code, language)
      setLastSubmission(newSubmission)
      setSubmissions([...submissions, newSubmission])
      alert("¡Código enviado exitosamente!")
    } finally {
      setSubmitting(false)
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
          <Link href="/student/assignments">
            <Button variant="outline" className="mt-4 bg-transparent">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Volver a mis asignaciones
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Link href="/student/assignments">
            <Button variant="ghost" size="sm" className="mb-4">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">{assignment.title}</h1>
          <p className="text-muted-foreground mt-2">{assignment.course}</p>
        </div>

        {/* Main Content - Two columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Assignment Details */}
          <div className="lg:col-span-1 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Detalles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Descripción</p>
                  <p className="text-sm mt-1">{assignment.description}</p>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-2">Fecha límite</p>
                  <p className="text-sm">
                    {new Date(assignment.dueDate).toLocaleDateString("es-ES", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">{assignment.dueTime}</p>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-2">Estado</p>
                  <Badge className={assignment.status === "active" ? "bg-blue-500" : "bg-gray-500"}>
                    {assignment.status === "active" ? "Activa" : "Cerrada"}
                  </Badge>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-3">Criterios de calificación</p>
                  <ul className="space-y-2">
                    {assignment.criteria.map((criterion) => (
                      <li key={criterion.id} className="flex items-center justify-between text-sm">
                        <span>{criterion.name}</span>
                        <Badge variant="secondary">{criterion.weight}%</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Code Editor and Results */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="editor" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="editor">Editor</TabsTrigger>
                <TabsTrigger value="results">Resultados</TabsTrigger>
                <TabsTrigger value="plagiarism">Plagio</TabsTrigger>
              </TabsList>

              {/* Editor Tab */}
              <TabsContent value="editor" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Editor de código</CardTitle>
                    <CardDescription>Escribe o pega tu solución aquí</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Lenguaje</label>
                      <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="python">Python</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium">Código</label>
                      <Textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="def solution():&#10;    pass"
                        className="font-mono mt-2 min-h-64"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={handleSubmit} disabled={submitting || !code.trim()}>
                        {submitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Enviando...
                          </>
                        ) : (
                          "Enviar intento"
                        )}
                      </Button>
                    </div>

                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>Puedes enviar múltiples intentos hasta la fecha límite.</AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Results Tab */}
              <TabsContent value="results" className="space-y-4">
                {lastSubmission ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Último resultado</CardTitle>
                      <CardDescription>Resultado de tu envío más reciente</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Estado</p>
                          <Badge
                            className={lastSubmission.status === "passed" ? "bg-green-500" : "bg-red-500"}
                            className="mt-2"
                          >
                            {lastSubmission.status === "passed" ? "Aprobado" : "Falló"}
                          </Badge>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Calificación</p>
                          <p className="text-3xl font-bold mt-2">{lastSubmission.grade}</p>
                        </div>
                      </div>

                      <div className="pt-4 border-t">
                        <p className="text-sm font-medium mb-3">Resultados de tests</p>
                        <div className="space-y-2">
                          {lastSubmission.testResults.map((result) => (
                            <div key={result.testId} className="flex items-start gap-3 p-2 bg-accent rounded">
                              {result.passed ? (
                                <Check className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                              ) : (
                                <X className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                              )}
                              <div className="flex-1">
                                <p className="text-sm font-medium">{result.testName}</p>
                                <p className="text-xs text-muted-foreground">{result.message}</p>
                                <p className="text-xs text-muted-foreground">
                                  Tiempo: {result.executionTime.toFixed(3)}s
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="text-xs text-muted-foreground">
                        Enviado: {new Date(lastSubmission.submittedAt).toLocaleString("es-ES")}
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-center text-muted-foreground">Aún no has enviado ningún código</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Plagiarism Tab */}
              <TabsContent value="plagiarism" className="space-y-4">
                {lastSubmission && lastSubmission.plagiarismPercentage > 0 ? (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Reporte de plagio</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Alert
                        className={lastSubmission.plagiarismPercentage > 50 ? "border-red-500" : "border-yellow-500"}
                      >
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          Similitud detectada: <strong>{lastSubmission.plagiarismPercentage}%</strong>
                        </AlertDescription>
                      </Alert>

                      {lastSubmission.plagiarismDetails && lastSubmission.plagiarismDetails.length > 0 && (
                        <div>
                          <p className="text-sm font-medium mb-3">Coincidencias encontradas</p>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>ID Envío</TableHead>
                                <TableHead>Estudiante</TableHead>
                                <TableHead>Similitud</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {lastSubmission.plagiarismDetails.map((detail) => (
                                <TableRow key={detail.id}>
                                  <TableCell className="font-mono text-sm">{detail.id}</TableCell>
                                  <TableCell>{detail.matchingStudent}</TableCell>
                                  <TableCell>{detail.percentage}%</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-center text-muted-foreground">Sin plagio detectado</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
