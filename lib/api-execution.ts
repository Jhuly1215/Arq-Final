import type { Submission, TestResult } from "./types"

// Configuración de la API
const EXECUTION_API_BASE_URL = process.env.NEXT_PUBLIC_EXECUTION_API_URL || "http://localhost:8003/api/v1"

// Interfaces para el Execution Service
interface ExecuteCodeRequest {
  submission_id: number
  language: string
  code: string
  tests: Array<{
    input: string
    expected_output: string
    weight?: number
  }>
}

interface ExecuteCodeResponse {
  status: "OK" | "ERROR" | "TIMEOUT"
  score: number
  details: {
    message: string
    passed: number
    failed: number
    error?: string
  }
  test_results: Array<{
    passed: boolean
    input: string
    expected_output: string
    actual_output: string
    error: string | null
    execution_time: number
  }>
  total_tests: number
  passed_tests: number
  execution_time: number
  timestamp: string
}

interface ExecutionLog {
  submission_id: number
  language: string
  status: string
  score: number
  execution_time: number
  output: string
  error: string | null
  timestamp: string
}

// Función para ejecutar código
export async function executeCode(
  submissionId: number,
  code: string,
  language: "python" | "javascript" | "java" | "cpp",
  tests: Array<{ input: string; expectedOutput: string }>
): Promise<ExecuteCodeResponse> {
  try {
    const request: ExecuteCodeRequest = {
      submission_id: submissionId,
      language: language === "cpp" ? "javascript" : language, // Map cpp to javascript for now
      code: code,
      tests: tests.map((t) => ({
        input: t.input,
        expected_output: t.expectedOutput,
        weight: 1.0,
      })),
    }

    const response = await fetch(`${EXECUTION_API_BASE_URL}/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Error desconocido" }))
      throw new Error(error.detail || `HTTP error! status: ${response.status}`)
    }

    const data: ExecuteCodeResponse = await response.json()
    return data
  } catch (error) {
    console.error("Error executing code:", error)
    throw error
  }
}

// Función para obtener logs de una submission
export async function getSubmissionLogs(submissionId: number): Promise<ExecutionLog[]> {
  try {
    const response = await fetch(`${EXECUTION_API_BASE_URL}/logs/submission/${submissionId}`)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.logs || []
  } catch (error) {
    console.error("Error fetching submission logs:", error)
    return []
  }
}

// Función para obtener logs recientes
export async function getRecentLogs(limit: number = 50): Promise<ExecutionLog[]> {
  try {
    const response = await fetch(`${EXECUTION_API_BASE_URL}/logs/recent?limit=${limit}`)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.logs || []
  } catch (error) {
    console.error("Error fetching recent logs:", error)
    return []
  }
}

// Función para obtener todos los logs (debug)
export async function getAllLogs(): Promise<{
  total_logs: number
  logs: ExecutionLog[]
  by_submission: Record<number, ExecutionLog[]>
  submission_ids: number[]
}> {
  try {
    const response = await fetch(`${EXECUTION_API_BASE_URL}/logs/all`)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error("Error fetching all logs:", error)
    return {
      total_logs: 0,
      logs: [],
      by_submission: {},
      submission_ids: [],
    }
  }
}

// Función auxiliar para mapear los resultados de ejecución a TestResult del frontend
export function mapExecutionResultsToTestResults(
  executionResponse: ExecuteCodeResponse,
  testIds: string[]
): TestResult[] {
  return executionResponse.test_results.map((result, index) => ({
    testId: testIds[index] || `test-${index}`,
    testName: `Test ${index + 1}`,
    passed: result.passed,
    executionTime: result.execution_time,
    message: result.error || (result.passed ? "Passed" : `Expected: ${result.expected_output}, Got: ${result.actual_output}`),
  }))
}

// Función auxiliar para calcular el grado basado en el score
export function calculateGrade(score: number): number {
  // El score viene de 0-100, podemos mapearlo directamente
  return Math.round(score)
}

// Función para convertir el status de ejecución al status de submission
export function mapExecutionStatusToSubmissionStatus(
  executionStatus: "OK" | "ERROR" | "TIMEOUT",
  passedTests: number,
  totalTests: number
): "pending" | "passed" | "failed" {
  if (executionStatus === "ERROR" || executionStatus === "TIMEOUT") {
    return "failed"
  }

  // Si pasó todos los tests, está aprobado
  if (passedTests === totalTests && totalTests > 0) {
    return "passed"
  }

  // Si pasó al menos el 60% de los tests, considerarlo aprobado
  if (totalTests > 0 && (passedTests / totalTests) >= 0.6) {
    return "passed"
  }

  return "failed"
}

// Función para verificar que el servicio de ejecución esté disponible
export async function checkExecutionServiceHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${EXECUTION_API_BASE_URL.replace('/api/v1', '')}/health`, {
      method: "GET",
    })
    return response.ok
  } catch (error) {
    console.error("Execution service is not available:", error)
    return false
  }
}