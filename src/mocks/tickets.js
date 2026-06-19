const FIRST_NAMES = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'James', 'Sophia', 'Oliver',
  'Isabella', 'William', 'Mia', 'Benjamin', 'Charlotte', 'Elijah', 'Amelia',
  'Lucas', 'Harper', 'Mason', 'Evelyn', 'Logan',
]

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez',
  'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
]

const SUBJECTS = [
  'Cannot login to my account',
  'Payment failed during checkout',
  'Order not received after 2 weeks',
  'Refund request for damaged item',
  'Need to change shipping address',
  'App crashes on startup',
  'Unable to reset password',
  'Billing discrepancy on invoice',
  'Feature request: dark mode',
  'Account locked after failed attempts',
  'Subscription renewal issue',
  'Missing items in my order',
  'Slow loading times on dashboard',
  'Integration with Slack not working',
  'Data export failing',
  'Two-factor authentication broken',
  'Cannot update profile picture',
  'Email notifications not arriving',
  'API rate limit exceeded',
  'Mobile app not syncing',
  'Search function returning wrong results',
  'File upload size limit too small',
  'Cannot cancel subscription',
  'Duplicate charges on card',
  'Account migration request',
  'Single sign-on configuration help',
  'Webhook delivery failures',
  'Report generation timing out',
  'User permissions not working correctly',
  'Calendar sync issues',
]

const STATUSES = ['open', 'pending', 'resolved']
const PRIORITIES = ['low', 'medium', 'high', 'urgent']

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomDate(daysBack) {
  const now = Date.now()
  const offset = Math.floor(Math.random() * daysBack * 86400000)
  return new Date(now - offset).toISOString()
}

function generateTickets(count = 237) {
  const tickets = []

  for (let i = 1; i <= count; i++) {
    const firstName = randomItem(FIRST_NAMES)
    const lastName = randomItem(LAST_NAMES)
    const createdAt = randomDate(90)

    tickets.push({
      id: `TKT-${i.toString().padStart(4, '0')}`,
      subject: randomItem(SUBJECTS),
      status: randomItem(STATUSES),
      priority: randomItem(PRIORITIES),
      assigneeId: Math.random() > 0.3 ? `tm-${String(Math.floor(Math.random() * 8) + 1).padStart(3, '0')}` : null,
      customerName: `${firstName} ${lastName}`,
      customerEmail: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      createdAt,
      updatedAt: createdAt,
    })
  }

  return tickets
}

let ticketStore = generateTickets()

export function getTicketStore() {
  return ticketStore
}

export function setTicketStore(tickets) {
  ticketStore = tickets
}

export function resetTicketStore() {
  ticketStore = generateTickets()
}

export default ticketStore
