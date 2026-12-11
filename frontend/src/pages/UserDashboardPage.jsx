import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TicketPlus, Ticket, Clock, CheckCircle2, ArrowRight } from 'lucide-react'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import { ticketService } from '../services/ticket.service'
import { STATUS_STYLES, TICKET_STATUS } from '../utils/constants'
import { getStoredUser } from '../utils/auth'
import { usePageTitle } from '../hooks/usePageTitle'

export default function UserDashboardPage() {
  usePageTitle('Overview')
  const user = getStoredUser()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    ticketService
      .list({ limit: 5 })
      .then((data) => setTickets(data.tickets || data || []))
      .catch((err) =>
        setError(err.response?.data?.message || 'Could not load tickets.'),
      )
      .finally(() => setLoading(false))
  }, [])

  const openCount = tickets.filter((t) => t.status === TICKET_STATUS.OPEN).length

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Here&apos;s what&apos;s happening with your support tickets.
          </p>
        </div>
        <Link to="/tickets/new">
          <Button>
            <TicketPlus size={16} /> New ticket
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Open tickets', value: openCount, icon: Ticket, tint: 'bg-sky-50 text-sky-600' },
          { label: 'In progress', value: tickets.filter((t) => t.status === TICKET_STATUS.IN_PROGRESS).length, icon: Clock, tint: 'bg-amber-50 text-amber-600' },
          { label: 'Resolved', value: tickets.filter((t) => t.status === TICKET_STATUS.RESOLVED || t.status === TICKET_STATUS.CLOSED).length, icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-600' },
        ].map(({ label, value, icon: Icon, tint }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-ink-500">{label}</p>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${tint}`}>
                <Icon size={17} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink-900">{value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-ink-900">Recent tickets</h2>
          <Link
            to="/tickets"
            className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6" />
          </div>
        ) : error ? (
          <p className="px-5 py-10 text-center text-sm text-ink-500">{error}</p>
        ) : tickets.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-ink-500">No tickets yet.</p>
            <Link to="/tickets/new" className="mt-3 inline-block">
              <Button variant="secondary" size="sm">
                <TicketPlus size={14} /> Create your first ticket
              </Button>
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-ink-100">
            {tickets.map((ticket) => (
              <li key={ticket._id || ticket.id}>
                <Link
                  to={`/tickets/${ticket._id || ticket.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-ink-50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900">
                      {ticket.subject}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {ticket.category || 'General'} ·{' '}
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className={STATUS_STYLES[ticket.status] || STATUS_STYLES.open}>
                    {ticket.status?.replace('_', ' ')}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
