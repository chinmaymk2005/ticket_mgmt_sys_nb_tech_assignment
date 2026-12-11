export const TICKET_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
}

export const TICKET_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
}

export const TICKET_CATEGORIES = [
  'Billing',
  'Technical Issue',
  'Account Access',
  'Feature Request',
  'General Inquiry',
]

export const STATUS_STYLES = {
  [TICKET_STATUS.OPEN]: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  [TICKET_STATUS.IN_PROGRESS]: 'bg-amber-50 text-amber-700 ring-amber-600/25',
  [TICKET_STATUS.RESOLVED]: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  [TICKET_STATUS.CLOSED]: 'bg-ink-100 text-ink-600 ring-ink-500/20',
}

export const PRIORITY_STYLES = {
  [TICKET_PRIORITY.LOW]: 'bg-ink-100 text-ink-600 ring-ink-500/20',
  [TICKET_PRIORITY.MEDIUM]: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  [TICKET_PRIORITY.HIGH]: 'bg-amber-50 text-amber-700 ring-amber-600/25',
  [TICKET_PRIORITY.URGENT]: 'bg-rose-50 text-rose-700 ring-rose-600/20',
}

export const ROLE = {
  USER: 'user',
  ADMIN: 'admin',
}
