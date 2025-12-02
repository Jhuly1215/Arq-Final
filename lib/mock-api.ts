import type { Assignment, Submission, AuditLog, LmsExportData } from "./types"
import {
  executeCode,
  mapExecutionResultsToTestResults,
  calculateGrade,
  mapExecutionStatusToSubmissionStatus,
} from "./api-execution"

// Mock Data Storage
const mockAssignments: Assignment[] = [
  {
    id: "1",
    title: "Números Primos",
    description: "Implementa un algoritmo para encontrar números primos hasta N",
    course: "Programación Avanzada",
    dueDate: "2024-12-15",
    dueTime: "23:59",
    status: "active",
    createdBy: "prof1",
    criteria: [
      { id: "1", name: "Pasa todos los tests", weight: 60 },
      { id: "2", name: "Eficiencia aceptable", weight: 25 },
      { id: "3", name: "Código limpio", weight: 15 },
    ],
    tests: [
      { id: "t1", name: "Test básico", input: "10", expectedOutput: "2 3 5 7" },
      { id: "t2", name: "Test grande", input: "20", expectedOutput: "2 3 5 7 11 13 17 19" },
    ],
  },
  {
    id: "2",
    title: "Suma de dos números",
    description: "Lee dos números y devuelve su suma",
    course: "Programación Básica",
    dueDate: "2024-12-20",
    dueTime: "18:00",
    status: "active",
    createdBy: "prof1",
    criteria: [
      { id: "3", name: "Funcionalidad correcta", weight: 70 },
      { id: "4", name: "Manejo de entrada", weight: 30 },
    ],
    tests: [
      { id: "t3", name: "Test suma simple", input: "5 7", expectedOutput: "12" },
      { id: "t4", name: "Test suma negativos", input: "-3 8", expectedOutput: "5" },
    ],
  },
  {
    id: "3",
    title: "Estructuras de Datos",
    description: "Implementa Stack y Queue",
    course: "Programación Avanzada",
    dueDate: "2024-12-10",
    dueTime: "23:59",
    status: "closed",
    createdBy: "prof1",
    criteria: [
      { id: "6", name: "Stack correcto", weight: 50 },
      { id: "7", name: "Queue correcto", weight: 50 },
    ],
    tests: [{ id: "t5", name: "Test Stack Push/Pop", input: "push:1,pop", expectedOutput: "1" }],
  },
]

// Storage para submissions reales
const mockSubmissions: Submission[] = []

const mockAuditLogs: AuditLog[] = [
  {
    id: "log1",
    timestamp: "2024-12-14T15:30:00",
    userId: "prof1",
    userName: "Dr. Roberto Pérez",
    action: "Calificación manual ajustada",
    assignmentId: "1",
    assignmentTitle: "Números Primos",
    studentId: "std2",
    studentName: "María López",
    previousGrade: 85,
    newGrade: 88,
    reason: "Análisis de código mejorado, merece puntos adicionales",
  },
]

// API Mock Functions

export async function getAssignmentsByRole(role: string, studentId?: string): Promise<Assignment[]> {
  await new Promise((resolve) => setTimeout(resolve, 300))

  if (role === "student" && studentId) {
    return mockAssignments
  }

  return mockAssignments
}

export async function getAssignmentDetails(id: string): Promise<Assignment | null> {
  await new Promise((resolve) => setTimeout(resolve, 200))
  return mockAssignments.find((a) => a.id === id) || null
}

export async function getSubmissionsByAssignment(assignmentId: string): Promise<Submission[]> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return mockSubmissions.filter((s) => s.assignmentId === assignmentId)
}

export async function getSubmissionsByStudent(studentId: string): Promise<Submission[]> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return mockSubmissions.filter((s) => s.studentId === studentId)
}

/**
 * FUNCIÓN ACTUALIZADA: Ahora ejecuta código REAL usando el Execution Service
 */
export async function submitCode(
  assignmentId: string,
  studentId: string,
  code: string,
  language: string
): Promise<Submission> {
  try {
    // Obtener la asignación para los tests
    const assignment = await getAssignmentDetails(assignmentId)
    if (!assignment) {
      throw new Error("Asignación no encontrada")
    }

    // Calcular el número de intento
    const studentSubmissions = mockSubmissions.filter(
      (s) => s.assignmentId === assignmentId && s.studentId === studentId
    )
    const attemptNumber = studentSubmissions.length + 1

    // Crear ID de submission único
    const submissionId = mockSubmissions.length + 1

    // Preparar tests para el execution service
    const tests = assignment.tests.map((test) => ({
      input: test.input,
      expectedOutput: test.expectedOutput,
    }))

    // Ejecutar código usando el servicio real
    console.log("Ejecutando código en Execution Service...")
    const executionResult = await executeCode(
      submissionId,
      code,
      language as "python" | "javascript" | "java" | "cpp",
      tests
    )

    console.log("Resultado de ejecución:", executionResult)

    // Mapear resultados
    const testResults = mapExecutionResultsToTestResults(
      executionResult,
      assignment.tests.map((t) => t.id)
    )

    const grade = calculateGrade(executionResult.score)
    const status = mapExecutionStatusToSubmissionStatus(
      executionResult.status,
      executionResult.passed_tests,
      executionResult.total_tests
    )

    // Crear nueva submission
    const newSubmission: Submission = {
      id: `sub${submissionId}`,
      assignmentId,
      studentId,
      studentName: "Estudiante",
      code,
      language: language as any,
      submittedAt: new Date().toISOString(),
      attemptNumber,
      status,
      grade,
      testResults,
      plagiarismPercentage: 0, // TODO: Implementar detección de plagio
    }

    // Guardar submission
    mockSubmissions.push(newSubmission)

    console.log("Submission guardada:", newSubmission)

    return newSubmission
  } catch (error) {
    console.error("Error en submitCode:", error)

    // Crear submission con error
    const errorSubmission: Submission = {
      id: Math.random().toString(36).substr(2, 9),
      assignmentId,
      studentId,
      studentName: "Estudiante",
      code,
      language: language as any,
      submittedAt: new Date().toISOString(),
      attemptNumber: 1,
      status: "failed",
      grade: 0,
      testResults: [
        {
          testId: "error",
          testName: "Error de ejecución",
          passed: false,
          executionTime: 0,
          message: error instanceof Error ? error.message : "Error desconocido al ejecutar el código",
        },
      ],
      plagiarismPercentage: 0,
    }

    mockSubmissions.push(errorSubmission)
    return errorSubmission
  }
}

export async function getSubmissionDetails(submissionId: string): Promise<Submission | null> {
  await new Promise((resolve) => setTimeout(resolve, 200))
  return mockSubmissions.find((s) => s.id === submissionId) || null
}

export async function getPlagiarismReport(assignmentId: string): Promise<Submission[]> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return mockSubmissions
    .filter((s) => s.assignmentId === assignmentId && s.plagiarismPercentage > 0)
    .sort((a, b) => b.plagiarismPercentage - a.plagiarismPercentage)
}

export async function createAssignment(assignment: Omit<Assignment, "id" | "createdBy">): Promise<Assignment> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const newAssignment: Assignment = {
    ...assignment,
    id: Math.random().toString(36).substr(2, 9),
    createdBy: "prof1",
  }

  mockAssignments.push(newAssignment)
  return newAssignment
}

export async function updateAssignment(id: string, updates: Partial<Assignment>): Promise<Assignment | null> {
  await new Promise((resolve) => setTimeout(resolve, 500))

  const index = mockAssignments.findIndex((a) => a.id === id)
  if (index === -1) return null

  mockAssignments[index] = { ...mockAssignments[index], ...updates }
  return mockAssignments[index]
}

export async function getAuditLogs(filters?: { year?: string; course?: string; assignmentId?: string }): Promise<
  AuditLog[]
> {
  await new Promise((resolve) => setTimeout(resolve, 300))

  let result = [...mockAuditLogs]

  if (filters?.assignmentId) {
    result = result.filter((log) => log.assignmentId === filters.assignmentId)
  }

  return result
}

export async function getLmsExportData(filters?: { period?: string; course?: string }): Promise<LmsExportData[]> {
  await new Promise((resolve) => setTimeout(resolve, 400))

  return mockSubmissions.map((sub) => {
    const assignment = mockAssignments.find((a) => a.id === sub.assignmentId)
    return {
      studentName: sub.studentName,
      studentId: sub.studentId,
      assignmentTitle: assignment?.title || "Unknown",
      assignmentId: sub.assignmentId,
      grade: sub.grade,
      status: sub.status,
      submissionDate: sub.submittedAt,
    }
  })
}

export function generateCsvExport(data: LmsExportData[]): string {
  const headers = ["Estudiante", "ID Estudiante", "Asignación", "ID Asignación", "Nota", "Estado", "Fecha Envío"]
  const rows = data.map((item) => [
    item.studentName,
    item.studentId,
    item.assignmentTitle,
    item.assignmentId,
    item.grade,
    item.status,
    new Date(item.submissionDate).toLocaleDateString(),
  ])

  const csv = [headers, ...rows].map((row) => row.join(",")).join("\n")
  return csv
}