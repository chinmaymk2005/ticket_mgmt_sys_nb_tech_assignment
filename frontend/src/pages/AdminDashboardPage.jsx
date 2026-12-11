import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ticket, Users, CheckCircle2, Timer, ArrowRight } from 'lucide-react'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Spinner from '../components/common/Spinner'
import { ticketService } from '../services/ticket.service'
import { STATUS_STYLES } from '../utils/constants'
import { usePageTitle } from '../hooks/usePageTitle'

export default function AdminDashboardPage() {
  usePageTitle('Admin Dashboard')
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    ticketService
      .list()
      .then((data) => setTickets(data.tickets || data || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load data.'))
      .finally(() => setLoading(false))
  }, [])

  const byStatus = (s) => tickets.filter((t) => t.status === s).length

  const stats = [
    { label: 'Total tickets', value: tickets.length, icon: Ticket, tint: 'bg-brand-50 text-brand-600' },
    { label: 'Open', value: byStatus('open'), icon: Timer, tint: 'bg-sky-50 text-sky-600' },
    { label: 'In progress', value: byStatus('in_progress'), icon: Users, tint: 'bg-amber-50 text-amber-600' },
    { label: 'Resolved', value: byStatus('resolved') + byStatus('closed'), icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-600' },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-ink-500">
          Organization-wide support metrics and ticket oversight.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tint }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-ink-500">{label}</p>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${tint}`}>
                <Icon size={17} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-semibold text-ink-900">{loading ? '—' : value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-ink-900">All tickets</h2>
        </div>
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6" />
          </div>
        ) : error ? (
          <p className="px-5 py-10 text-center text-sm text-ink-500">{error}</p>
        ) : tickets.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-ink-500">No tickets yet.</p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {tickets.slice(0, 10).map((ticket) => (
              <li key={ticket._id || ticket.id}>
                <Link
                  to={`/tickets/${ticket._id || ticket.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-ink-50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900">{ticket.subject}</p>
                    <p className="mt-0.5 text-xs text-ink-500">
                      {ticket.requester?.name || ticket.requester?.email || 'Unknown'} ·{' '}
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className={STATUS_STYLES[ticket.status] || STATUS_STYLES.open}>
                    {ticket.status?.replace('_', ' ')}
                  </Badge>
                  <ArrowRight size={15} className="text-ink-300" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
