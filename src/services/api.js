import { getTicketStore, setTicketStore } from '../mocks/tickets.js'
import teammates from '../mocks/teammates.js'
import {
  randomDelay,
  shouldFail,
  getRandomErrorReason,
  generateOperationId,
  generateRollbackToken,
} from '../utils/helpers.js'

const rollbackStore = new Map()

export async function fetchTickets({ page = 1, pageSize = 25, filters = {}, sortBy = 'createdAt', sortDir = 'desc', signal } = {}) {
  await randomDelay(200, 500)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')

  let tickets = [...getTicketStore()].filter(t => !t._deleted)

  if (filters.status?.length) {
    tickets = tickets.filter(t => filters.status.includes(t.status))
  }
  if (filters.priority?.length) {
    tickets = tickets.filter(t => filters.priority.includes(t.priority))
  }
  if (filters.assigneeId !== undefined && filters.assigneeId !== null) {
    if (filters.assigneeId === 'unassigned') {
      tickets = tickets.filter(t => !t.assigneeId)
    } else {
      tickets = tickets.filter(t => t.assigneeId === filters.assigneeId)
    }
  }
  if (filters.search) {
    const q = filters.search.toLowerCase()
    tickets = tickets.filter(t =>
      t.subject.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q)
    )
  }

  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
  const statusOrder = { open: 0, pending: 1, resolved: 2, archived: 3 }

  tickets.sort((a, b) => {
    let aVal, bVal
    if (sortBy === 'priority') {
      aVal = priorityOrder[a.priority]
      bVal = priorityOrder[b.priority]
    } else if (sortBy === 'status') {
      aVal = statusOrder[a.status]
      bVal = statusOrder[b.status]
    } else {
      aVal = new Date(a[sortBy]).getTime()
      bVal = new Date(b[sortBy]).getTime()
    }
    return sortDir === 'asc' ? aVal - bVal : bVal - aVal
  })

  const totalCount = tickets.length
  const totalPages = Math.ceil(totalCount / pageSize)
  const start = (page - 1) * pageSize
  const pageTickets = tickets.slice(start, start + pageSize)

  return {
    tickets: pageTickets,
    totalCount,
    page,
    pageSize,
    totalPages,
  }
}

export async function bulkArchive(ticketIds) {
  await randomDelay(300, 800)

  const store = getTicketStore()
  const results = ticketIds.map(ticketId => {
    const ticket = store.find(t => t.id === ticketId)
    if (!ticket) {
      return { ticketId, status: 'failed', error: 'Ticket not found' }
    }
    if (ticket.status === 'archived') {
      return { ticketId, status: 'failed', error: 'Already archived' }
    }
    if (shouldFail()) {
      return { ticketId, status: 'failed', error: getRandomErrorReason() }
    }
    ticket.status = 'archived'
    ticket.updatedAt = new Date().toISOString()
    return { ticketId, status: 'success', error: null }
  })

  setTicketStore(store)

  return {
    operationId: generateOperationId(),
    results,
    summary: {
      total: results.length,
      succeeded: results.filter(r => r.status === 'success').length,
      failed: results.filter(r => r.status === 'failed').length,
    },
  }
}

export async function bulkAssign(ticketIds, assigneeId) {
  await randomDelay(300, 800)

  const teammate = teammates.find(t => t.id === assigneeId)
  if (!teammate) {
    return {
      operationId: generateOperationId(),
      results: ticketIds.map(ticketId => ({
        ticketId,
        status: 'failed',
        error: 'Unknown assignee',
      })),
      summary: { total: ticketIds.length, succeeded: 0, failed: ticketIds.length },
    }
  }

  const store = getTicketStore()
  const results = ticketIds.map(ticketId => {
    const ticket = store.find(t => t.id === ticketId)
    if (!ticket) {
      return { ticketId, status: 'failed', error: 'Ticket not found' }
    }
    if (shouldFail()) {
      return { ticketId, status: 'failed', error: getRandomErrorReason() }
    }
    ticket.assigneeId = assigneeId
    ticket.updatedAt = new Date().toISOString()
    return { ticketId, status: 'success', error: null }
  })

  setTicketStore(store)

  return {
    operationId: generateOperationId(),
    results,
    summary: {
      total: results.length,
      succeeded: results.filter(r => r.status === 'success').length,
      failed: results.filter(r => r.status === 'failed').length,
    },
  }
}

export async function bulkDelete(ticketIds) {
  await randomDelay(300, 800)

  const store = getTicketStore()
  const snapshots = []
  const results = ticketIds.map(ticketId => {
    const ticket = store.find(t => t.id === ticketId)
    if (!ticket) {
      return { ticketId, status: 'failed', error: 'Ticket not found' }
    }
    if (shouldFail()) {
      return { ticketId, status: 'failed', error: getRandomErrorReason() }
    }
    snapshots.push({ ...ticket })
    ticket._deleted = true
    ticket.updatedAt = new Date().toISOString()
    return { ticketId, status: 'success', error: null }
  })

  setTicketStore(store)

  const rollbackToken = generateRollbackToken()
  const expiresAt = new Date(Date.now() + 30000).toISOString()
  rollbackStore.set(rollbackToken, { snapshots, expiresAt })

  setTimeout(() => rollbackStore.delete(rollbackToken), 30000)

  return {
    operationId: generateOperationId(),
    rollbackToken,
    rollbackExpiresAt: expiresAt,
    results,
    summary: {
      total: results.length,
      succeeded: results.filter(r => r.status === 'success').length,
      failed: results.filter(r => r.status === 'failed').length,
    },
  }
}

export async function rollbackDelete(rollbackToken) {
  await randomDelay(200, 500)

  const entry = rollbackStore.get(rollbackToken)
  if (!entry) {
    return {
      restored: [],
      failed: [{ ticketId: 'unknown', error: 'Rollback expired' }],
      summary: { total: 0, restored: 0, failed: 1 },
    }
  }

  if (new Date(entry.expiresAt) < new Date()) {
    rollbackStore.delete(rollbackToken)
    return {
      restored: [],
      failed: entry.snapshots.map(s => ({ ticketId: s.id, error: 'Rollback expired' })),
      summary: { total: entry.snapshots.length, restored: 0, failed: entry.snapshots.length },
    }
  }

  const store = getTicketStore()
  const restored = []
  const failed = []

  for (const snapshot of entry.snapshots) {
    const idx = store.findIndex(t => t.id === snapshot.id)
    if (idx !== -1) {
      store[idx] = { ...snapshot }
      restored.push(snapshot.id)
    } else {
      failed.push({ ticketId: snapshot.id, error: 'Ticket not found in store' })
    }
  }

  setTicketStore(store)
  rollbackStore.delete(rollbackToken)

  return {
    restored,
    failed,
    summary: { total: entry.snapshots.length, restored: restored.length, failed: failed.length },
  }
}

export async function fetchTeammates() {
  await randomDelay(100, 200)
  return { teammates: [...teammates] }
}
