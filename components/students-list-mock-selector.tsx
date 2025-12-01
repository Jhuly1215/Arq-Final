"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const MOCK_STUDENTS = [
  { id: "std1", name: "Juan García" },
  { id: "std2", name: "María López" },
  { id: "std3", name: "Carlos Rodríguez" },
  { id: "std4", name: "Ana Martínez" },
]

interface StudentListMockSelectorProps {
  onSelect?: (studentId: string) => void
}

export function StudentListMockSelector({ onSelect }: StudentListMockSelectorProps) {
  const [selected, setSelected] = useState(MOCK_STUDENTS[0].id)

  const handleChange = (value: string) => {
    setSelected(value)
    onSelect?.(value)
  }

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium">Simular estudiante:</label>
      <Select value={selected} onValueChange={handleChange}>
        <SelectTrigger className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MOCK_STUDENTS.map((student) => (
            <SelectItem key={student.id} value={student.id}>
              {student.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
