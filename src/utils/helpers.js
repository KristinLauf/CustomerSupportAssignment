export const STATUSES = ['open', 'pending', 'resolved', 'archived']
export const PRIORITIES = ['low', 'medium', 'high', 'urgent']

export const ERROR_REASONS = [
  'Server timeout',
  'Conflict: ticket locked',
  'Internal server error',
]

export function generateId(prefix = 'TKT') {
  const num = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `${prefix}-${num}`
}

export function generateOperationId() {
  return `op-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function generateRollbackToken() {
  return `rb-${Math.random().toString(36).slice(2, 10)}`
}

export function formatDate(date) {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatRelativeDate(date) {
  const now = Date.now()
  const diff = now - new Date(date).getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return formatDate(date)
}

export function randomDelay(min, max) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function getRandomErrorReason() {
  return ERROR_REASONS[Math.floor(Math.random() * ERROR_REASONS.length)]
}

export function shouldFail(rate = 0.15) {
  return Math.random() < rate
}

export function chunk(array, size) {
  const chunks = []
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size))
  }
  return chunks
}
