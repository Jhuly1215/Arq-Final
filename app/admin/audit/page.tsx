"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { getAuditLogs } from "@/lib/mock-api"
import type { AuditLog } from "@/lib/types"
import { Loader2, Download } from "lucide-react"

export default function AuditPanelPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [year, setYear] = useState("2024")
  const [course, setCourse] = useState("all")
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getAuditLogs()
        setAuditLogs(data)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleExportReport = () => {
    const csv = generateCsvReport(auditLogs)
    downloadFile(csv, "audit-report.csv")
  }

  const generateCsvReport = (logs: AuditLog[]): string => {
    const headers = ["Fecha", "Usuario", "Acción", "Asignación", "Estudiante", "Nota Anterior", "Nota Nueva", "Razón"]
    const rows = logs.map((log) => [
      new Date(log.timestamp).toLocaleString("es-ES"),
      log.userName,
      log.action,
      log.assignmentTitle,
      log.studentName || "–",
      log.previousGrade || "–",
      log.newGrade || "–",
      log.reason,
    ])

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")
    return csv
  }

  const downloadFile = (content: string, filename: string) => {
    const element = document.createElement("a")
    element.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(content))
    element.setAttribute("download", filename)
    element.style.display = "none"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Panel de auditoría</h1>
            <p className="text-muted-foreground mt-2">Registro de cambios en calificaciones y eventos del sistema</p>
          </div>
          <Button onClick={handleExportReport}>
            <Download className="mr-2 h-4 w-4" />
            Exportar reporte
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total de eventos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{auditLogs.length}</div>
              <p className="text-xs text-muted-foreground mt-1">registrados en el período</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Cambios de calificación</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {auditLogs.filter((log) => log.previousGrade !== undefined).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">ajustes realizados</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Usuarios activos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{new Set(auditLogs.map((log) => log.userId)).size}</div>
              <p className="text-xs text-muted-foreground mt-1">realizaron cambios</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Año académico" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
              <SelectItem value="2022">2022</SelectItem>
            </SelectContent>
          </Select>

          <Select value={course} onValueChange={setCourse}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Selecciona curso" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los cursos</SelectItem>
              <SelectItem value="prog-avanzada">Programación Avanzada</SelectItem>
              <SelectItem value="data-science">Data Science</SelectItem>
              <SelectItem value="algoritmos">Algoritmos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Audit Logs Table */}
        <Card>
          <CardHeader>
            <CardTitle>Registro de cambios</CardTitle>
            <CardDescription>Historial completo de todas las acciones del sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Acción</TableHead>
                    <TableHead>Asignación</TableHead>
                    <TableHead>Estudiante</TableHead>
                    <TableHead>Nota Anterior</TableHead>
                    <TableHead>Nota Nueva</TableHead>
                    <TableHead className="text-right">Detalles</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        {new Date(log.timestamp).toLocaleDateString("es-ES", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell className="font-medium">{log.userName}</TableCell>
                      <TableCell>{log.action}</TableCell>
                      <TableCell>{log.assignmentTitle}</TableCell>
                      <TableCell>{log.studentName || "–"}</TableCell>
                      <TableCell>{log.previousGrade || "–"}</TableCell>
                      <TableCell>{log.newGrade || "–"}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedLog(log)
                            setDialogOpen(true)
                          }}
                        >
                          Ver
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Detail Dialog */}
      {selectedLog && (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Detalles del evento</DialogTitle>
              <DialogDescription>{new Date(selectedLog.timestamp).toLocaleString("es-ES")}</DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium">Usuario</p>
                <p className="text-sm text-muted-foreground mt-1">{selectedLog.userName}</p>
              </div>

              <div>
                <p className="text-sm font-medium">Acción</p>
                <p className="text-sm text-muted-foreground mt-1">{selectedLog.action}</p>
              </div>

              <div>
                <p className="text-sm font-medium">Asignación</p>
                <p className="text-sm text-muted-foreground mt-1">{selectedLog.assignmentTitle}</p>
              </div>

              {selectedLog.studentName && (
                <div>
                  <p className="text-sm font-medium">Estudiante</p>
                  <p className="text-sm text-muted-foreground mt-1">{selectedLog.studentName}</p>
                </div>
              )}

              {selectedLog.previousGrade !== undefined && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">Nota anterior</p>
                    <p className="text-lg font-bold text-red-500 mt-1">{selectedLog.previousGrade}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Nota nueva</p>
                    <p className="text-lg font-bold text-green-500 mt-1">{selectedLog.newGrade}</p>
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm font-medium">Razón</p>
                <Textarea value={selectedLog.reason} readOnly className="text-xs mt-1" />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  )
}
