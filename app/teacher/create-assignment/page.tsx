"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { createAssignment } from "@/lib/mock-api"
import type { Criterion, AutoTest } from "@/lib/types"
import { Plus, Trash2, ChevronLeft } from "lucide-react"
import Link from "next/link"

export default function CreateAssignmentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [course, setCourse] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [dueTime, setDueTime] = useState("23:59")
  const [criteria, setCriteria] = useState<Criterion[]>([])
  const [tests, setTests] = useState<AutoTest[]>([])
  const [newCriterionName, setNewCriterionName] = useState("")
  const [newCriterionWeight, setNewCriterionWeight] = useState("")
  const [newTestName, setNewTestName] = useState("")
  const [newTestInput, setNewTestInput] = useState("")
  const [newTestOutput, setNewTestOutput] = useState("")

  const handleAddCriterion = () => {
    if (newCriterionName.trim() && newCriterionWeight) {
      const newCriterion: Criterion = {
        id: Math.random().toString(36).substr(2, 9),
        name: newCriterionName,
        weight: Number.parseInt(newCriterionWeight),
      }
      setCriteria([...criteria, newCriterion])
      setNewCriterionName("")
      setNewCriterionWeight("")
    }
  }

  const handleRemoveCriterion = (id: string) => {
    setCriteria(criteria.filter((c) => c.id !== id))
  }

  const handleAddTest = () => {
    if (newTestName.trim() && newTestInput.trim() && newTestOutput.trim()) {
      const newTest: AutoTest = {
        id: Math.random().toString(36).substr(2, 9),
        name: newTestName,
        input: newTestInput,
        expectedOutput: newTestOutput,
      }
      setTests([...tests, newTest])
      setNewTestName("")
      setNewTestInput("")
      setNewTestOutput("")
    }
  }

  const handleRemoveTest = (id: string) => {
    setTests(tests.filter((t) => t.id !== id))
  }

  const handleSave = async () => {
    if (!title.trim() || !description.trim() || !course || !dueDate) {
      alert("Por favor completa todos los campos obligatorios")
      return
    }

    setLoading(true)
    try {
      await createAssignment({
        title,
        description,
        course,
        dueDate,
        dueTime,
        status: "active",
        criteria,
        tests,
      })

      alert("¡Asignación creada exitosamente!")
      router.push("/teacher/assignments")
    } finally {
      setLoading(false)
    }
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
          <h1 className="text-3xl font-bold">Crear nueva asignación</h1>
          <p className="text-muted-foreground mt-2">Define los detalles, criterios y tests automáticos</p>
        </div>

        {/* Main Form */}
        <Card>
          <CardHeader>
            <CardTitle>Información de la asignación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Title */}
            <div>
              <label className="text-sm font-medium">Nombre de la asignación *</label>
              <Input
                placeholder="Ej: Algoritmo de búsqueda binaria"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium">Descripción *</label>
              <Textarea
                placeholder="Describe los objetivos y requisitos de la tarea..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-2 min-h-24"
              />
            </div>

            {/* Course */}
            <div>
              <label className="text-sm font-medium">Curso *</label>
              <Select value={course} onValueChange={setCourse}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Selecciona un curso" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Programación Avanzada">Programación Avanzada</SelectItem>
                  <SelectItem value="Data Science">Data Science</SelectItem>
                  <SelectItem value="Algoritmos">Algoritmos</SelectItem>
                  <SelectItem value="Estructuras de Datos">Estructuras de Datos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Dates and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Fecha límite *</label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-2" />
              </div>
              <div>
                <label className="text-sm font-medium">Hora límite</label>
                <Input type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} className="mt-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Criteria Section */}
        <Card>
          <CardHeader>
            <CardTitle>Criterios de calificación</CardTitle>
            <CardDescription>Define los criterios y sus pesos para la evaluación</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4">
              <Input
                placeholder="Nombre del criterio"
                value={newCriterionName}
                onChange={(e) => setNewCriterionName(e.target.value)}
              />
              <Input
                type="number"
                placeholder="Peso (%)"
                min="0"
                max="100"
                value={newCriterionWeight}
                onChange={(e) => setNewCriterionWeight(e.target.value)}
              />
              <Button onClick={handleAddCriterion} variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Agregar
              </Button>
            </div>

            {criteria.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Criterio</TableHead>
                    <TableHead>Peso</TableHead>
                    <TableHead className="text-right">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {criteria.map((criterion) => (
                    <TableRow key={criterion.id}>
                      <TableCell>{criterion.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{criterion.weight}%</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveCriterion(criterion.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Tests Section */}
        <Card>
          <CardHeader>
            <CardTitle>Pruebas automáticas</CardTitle>
            <CardDescription>Define tests que se ejecutarán automáticamente en los envíos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 mb-4">
              <Input
                placeholder="Nombre del test"
                value={newTestName}
                onChange={(e) => setNewTestName(e.target.value)}
              />
              <Input
                placeholder="Input de entrada"
                value={newTestInput}
                onChange={(e) => setNewTestInput(e.target.value)}
              />
              <Input
                placeholder="Salida esperada"
                value={newTestOutput}
                onChange={(e) => setNewTestOutput(e.target.value)}
              />
              <Button onClick={handleAddTest} variant="outline" className="w-full bg-transparent">
                <Plus className="mr-2 h-4 w-4" />
                Agregar test
              </Button>
            </div>

            {tests.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Input</TableHead>
                    <TableHead>Output esperado</TableHead>
                    <TableHead className="text-right">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tests.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell className="font-medium">{test.name}</TableCell>
                      <TableCell className="font-mono text-sm">{test.input}</TableCell>
                      <TableCell className="font-mono text-sm">{test.expectedOutput}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveTest(test.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={loading}>
            {loading ? "Guardando..." : "Guardar asignación"}
          </Button>
          <Link href="/teacher/assignments">
            <Button variant="outline">Cancelar</Button>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  )
}
