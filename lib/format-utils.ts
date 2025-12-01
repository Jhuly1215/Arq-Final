export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString("es-ES", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatTime(date: string | Date): string {
  return new Date(date).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function isOverdue(dueDate: string, dueTime: string): boolean {
  const deadline = new Date(`${dueDate}T${dueTime}`)
  return new Date() > deadline
}

export function timeUntilDue(dueDate: string, dueTime: string): string {
  const deadline = new Date(`${dueDate}T${dueTime}`)
  const now = new Date()
  const diff = deadline.getTime() - now.getTime()

  if (diff < 0) return "Vencido"

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days} día${days > 1 ? "s" : ""}`
  if (hours > 0) return `${hours} hora${hours > 1 ? "s" : ""}`

  return "Menos de 1 hora"
}
