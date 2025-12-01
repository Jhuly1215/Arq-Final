import type { Assignment, Submission, AuditLog, LmsExportData } from "./types"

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
      { id: "t1", name: "Test básico", input: "10", expectedOutput: "[2, 3, 5, 7]" },
      {
        id: "t2",
        name: "Test grande",
        input: "50",
        expectedOutput: "[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]",
      },
    ],
  },
  {
    id: "2",
    title: "Análisis de Dados",
    description: "Procesa datos de ventas y genera reportes",
    course: "Data Science",
    dueDate: "2024-12-20",
    dueTime: "18:00",
    status: "active",
    createdBy: "prof1",
    criteria: [
      { id: "3", name: "Análisis correcto", weight: 50 },
      { id: "4", name: "Visualizaciones", weight: 30 },
      { id: "5", name: "Documentación", weight: 20 },
    ],
    tests: [],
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
    tests: [{ id: "t3", name: "Test Stack Push/Pop", input: "push:1,pop", expectedOutput: "1" }],
  },
]

const mockSubmissions: Submission[] = [
  {
    id: "sub1",
    assignmentId: "1",
    studentId: "std1",
    studentName: "Juan García",
    code: "def primes(n):\n  result = []\n  for num in range(2, n):\n    is_prime = True\n    for i in range(2, int(num**0.5) + 1):\n      if num % i == 0:\n        is_prime = False\n        break\n    if is_prime:\n      result.append(num)\n  return result",
    language: "python",
    submittedAt: "2024-12-14T10:30:00",
    attemptNumber: 1,
    status: "passed",
    grade: 92,
    testResults: [
      { testId: "t1", testName: "Test básico", passed: true, executionTime: 0.002, message: "Passed" },
      { testId: "t2", testName: "Test grande", passed: true, executionTime: 0.005, message: "Passed" },
    ],
    plagiarismPercentage: 5,
  },
  {
    id: "sub2",
    assignmentId: "1",
    studentId: "std2",
    studentName: "María López",
    code: "def primes(n):\n  result = []\n  for num in range(2, n):\n    is_prime = True\n    for i in range(2, int(num**0.5) + 1):\n      if num % i == 0:\n        is_prime = False\n        break\n    if is_prime:\n      result.append(num)\n  return result",
    language: "python",
    submittedAt: "2024-12-13T14:15:00",
    attemptNumber: 2,
    status: "passed",
    grade: 88,
    testResults: [
      { testId: "t1", testName: "Test básico", passed: true, executionTime: 0.003, message: "Passed" },
      { testId: "t2", testName: "Test grande", passed: true, executionTime: 0.006, message: "Passed" },
    ],
    plagiarismPercentage: 89,
    plagiarismDetails: [
      {
        id: "p1",
        matchingSubmissionId: "sub1",
        matchingStudent: "Juan García",
        percentage: 89,
      },
    ],
  },
  {
    id: "sub3",
    assignmentId: "1",
    studentId: "std3",
    studentName: "Carlos Rodríguez",
    code: "def primes(n):\n  return [x for x in range(2, n) if all(x % y != 0 for y in range(2, int(x**0.5) + 1))]",
    language: "python",
    submittedAt: "2024-12-12T09:00:00",
    attemptNumber: 1,
    status: "failed",
    grade: 45,
    testResults: [
      { testId: "t1", testName: "Test básico", passed: true, executionTime: 0.001, message: "Passed" },
      { testId: "t2", testName: "Test grande", passed: false, executionTime: 2.5, message: "Timeout exceeded" },
    ],
    plagiarismPercentage: 3,
  },
]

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
  {
    id: "log2",
    timestamp: "2024-12-13T10:15:00",
    userId: "admin1",
    userName: "Admin Sistema",
    action: "Reporte de auditoría generado",
    assignmentId: "1",
    assignmentTitle: "Números Primos",
    reason: "Auditoría anual de calificaciones",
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

export async function submitCode(
  assignmentId: string,
  studentId: string,
  code: string,
  language: string,
): Promise<Submission> {
  await new Promise((resolve) => setTimeout(resolve, 1500))

  const newSubmission: Submission = {
    id: Math.random().toString(36).substr(2, 9),
    assignmentId,
    studentId,
    studentName: "Nuevo Estudiante",
    code,
    language: language as any,
    submittedAt: new Date().toISOString(),
    attemptNumber: 1,
    status: Math.random() > 0.3 ? "passed" : "failed",
    grade: Math.floor(Math.random() * 40 + 60),
    testResults: [
      {
        testId: "t1",
        testName: "Test 1",
        passed: Math.random() > 0.2,
        executionTime: Math.random() * 0.01,
        message: Math.random() > 0.2 ? "Passed" : "Failed",
      },
    ],
    plagiarismPercentage: Math.floor(Math.random() * 20),
  }

  mockSubmissions.push(newSubmission)
  return newSubmission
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

  return mockSubmissions.map((sub) => ({
    studentName: sub.studentName,
    studentId: sub.studentId,
    assignmentTitle: "Assignment Title",
    assignmentId: sub.assignmentId,
    grade: sub.grade,
    status: sub.status,
    submissionDate: sub.submittedAt,
  }))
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
