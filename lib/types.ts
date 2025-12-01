export type UserRole = "student" | "teacher" | "admin"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  university: string
}

export interface Assignment {
  id: string
  title: string
  description: string
  course: string
  dueDate: string
  dueTime: string
  status: "active" | "closed" | "archived"
  createdBy: string
  criteria: Criterion[]
  tests: AutoTest[]
}

export interface Criterion {
  id: string
  name: string
  weight: number
}

export interface AutoTest {
  id: string
  name: string
  input: string
  expectedOutput: string
}

export interface Submission {
  id: string
  assignmentId: string
  studentId: string
  studentName: string
  code: string
  language: "python" | "javascript" | "java" | "cpp"
  submittedAt: string
  attemptNumber: number
  status: "pending" | "passed" | "failed"
  grade: number
  testResults: TestResult[]
  plagiarismPercentage: number
  plagiarismDetails?: PlagiarismDetail[]
}

export interface TestResult {
  testId: string
  testName: string
  passed: boolean
  executionTime: number
  message: string
}

export interface PlagiarismDetail {
  id: string
  matchingSubmissionId: string
  matchingStudent: string
  percentage: number
}

export interface AuditLog {
  id: string
  timestamp: string
  userId: string
  userName: string
  action: string
  assignmentId: string
  assignmentTitle: string
  studentId?: string
  studentName?: string
  previousGrade?: number
  newGrade?: number
  reason: string
}

export interface LmsExportData {
  studentName: string
  studentId: string
  assignmentTitle: string
  assignmentId: string
  grade: number
  status: string
  submissionDate: string
}
