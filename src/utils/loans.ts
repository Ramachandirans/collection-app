export function calculateDueDate(startDate: string, durationDays: number) {
  if (!startDate || !Number.isInteger(durationDays) || durationDays < 1) return ''
  const [year, month, day] = startDate.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + durationDays))
  return date.toISOString().slice(0, 10)
}

export function getTodayDate() {
  const date = new Date()
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}
