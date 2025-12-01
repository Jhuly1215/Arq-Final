"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { getLmsExportData, generateCsvExport } from "@/lib/mock-api"
import type { LmsExportData } from "@/lib/types"
import { Loader2, Download, Copy } from "lucide-react"

export default function LmsExportPage() {
  const [exportData, setExportData] = useState<LmsExportData[]>([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState("2024-1")
  const [course, setCourse] = useState("all")
  const [csvContent, setCsvContent] = useState("")
  const [showCsvDialog, setShowCsvDialog] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getLmsExportData()
        setExportData(data)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleGenerateExport = () => {
    if (exportData.length === 0) return

    const csv = generateCsvExport(exportData)
    setCsvContent(csv)
    setShowCsvDialog(true)
  }

  const handleDownloadCsv = () => {
    const element = document.createElement("a")
    element.setAttribute("href", "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent))
    element.setAttribute("download", `lms-export-${period}.csv`)
    element.style.display = "none"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(csvContent)
    alert("Contenido copiado al portapapeles")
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

  const totalRecords = exportData.length
  const passedCount = exportData.filter((item) => item.status === "passed").length
  const failedCount = exportData.filter((item) => item.status === "failed").length

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Exportar a LMS</h1>
            <p className="text-muted-foreground mt-2">Genera archivos de calificaciones para sistemas externos</p>
          </div>
          <Button onClick={handleGenerateExport} disabled={exportData.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Generar archivo
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Registros totales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalRecords}</div>
              <p className="text-xs text-muted-foreground mt-1">para exportar</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Aprobados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{passedCount}</div>
              <p className="text-xs text-muted-foreground mt-1">estado: passed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Fallidos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{failedCount}</div>
              <p className="text-xs text-muted-foreground mt-1">estado: failed</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Período académico" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-1">2024 - Período 1</SelectItem>
              <SelectItem value="2024-2">2024 - Período 2</SelectItem>
              <SelectItem value="2023-1">2023 - Período 1</SelectItem>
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
            </SelectContent>
          </Select>
        </div>

        {/* Export Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Datos de calificaciones</CardTitle>
            <CardDescription>Previsualización de los registros que serán exportados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Estudiante</TableHead>
                    <TableHead>Asignación</TableHead>
                    <TableHead>Nota</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Fecha de envío</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exportData.slice(0, 10).map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{item.studentName}</TableCell>
                      <TableCell>{item.assignmentTitle}</TableCell>
                      <TableCell className="font-bold">{item.grade}</TableCell>
                      <TableCell>
                        <Badge className={item.status === "passed" ? "bg-green-500" : "bg-red-500"}>
                          {item.status === "passed" ? "Aprobado" : "Falló"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(item.submissionDate).toLocaleDateString("es-ES", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {exportData.length > 10 && (
              <p className="text-xs text-muted-foreground mt-2">Mostrando 10 de {exportData.length} registros</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* CSV Export Dialog */}
      <Dialog open={showCsvDialog} onOpenChange={setShowCsvDialog}>
        <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Exportar datos a LMS</DialogTitle>
            <DialogDescription>Contenido CSV listo para importar en tu sistema de gestión académica</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Textarea value={csvContent} readOnly className="font-mono text-xs min-h-48" />

            <div className="flex gap-2">
              <Button onClick={handleDownloadCsv} className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Descargar CSV
              </Button>
              <Button onClick={handleCopyToClipboard} variant="outline" className="flex-1 bg-transparent">
                <Copy className="mr-2 h-4 w-4" />
                Copiar al portapapeles
              </Button>
            </div>

            <div className="bg-accent p-3 rounded text-sm">
              <p className="font-medium">Información</p>
              <p className="text-xs text-muted-foreground mt-1">
                Este archivo CSV contiene las calificaciones finales de todos los estudiantes y puede ser importado
                directamente en tu LMS o Mainframe.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
