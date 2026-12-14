import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { TicketPlus, Search } from 'lucide-react'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import { ticketService } from '../services/ticket.service'
import { STATUS_STYLES, PRIORITY_STYLES, TICKET_STATUS } from '../utils/constants'
import { usePageTitle } from '../hooks/usePageTitle'

const FILTERS = [
  { value: '', label: 'All' },
  { value: TICKET_STATUS.OPEN, label: 'Open' },
  { value: TICKET_STATUS.IN_PROGRESS, label: 'In progress' },
  { value: TICKET_STATUS.RESOLVED, label: 'Resolved' },
  { value: TICKET_STATUS.CLOSED, label: 'Closed' },
]

export default function TicketsPage() {
  usePageTitle('My Tickets')
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [searchParams] = useSearchParams()
  const urlSearch = searchParams.get('search') ?? ''
  const [search, setSearch] = useState(urlSearch)

  // keep the search box in sync when the navbar search navigates here with ?search=
  useEffect(() => {
    setSearch(urlSearch)
  }, [urlSearch])

  useEffect(() => {
    setLoading(true)
    ticketService
      .list(status ? { status } : {})
      .then((data) => setTickets(data.tickets || data || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load tickets.'))
      .finally(() => setLoading(false))
  }, [status])

  const query = search.trim().toLowerCase()
  const filteredTickets = query
    ? tickets.filter((t) => (t.subject || '').toLowerCase().includes(query))
    : tickets

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">My Tickets</h1>
          <p className="mt-1 text-sm text-ink-500">Track and manage your support requests.</p>
        </div>
        <Link to="/tickets/new">
          <Button>
            <TicketPlus size={16} /> New ticket
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatus(f.value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              status === f.value
                ? 'bg-ink-900 text-white'
                : 'bg-white text-ink-600 ring-1 ring-inset ring-ink-200 hover:bg-ink-50'
            }`}
          >
            {f.label}
          </button>
        ))}
        <div className="relative ml-auto hidden sm:block">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets..."
            className="h-9 w-56 rounded-lg border border-ink-200 bg-white pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6" />
          </div>
        ) : error ? (
          <p className="px-5 py-12 text-center text-sm text-ink-500">{error}</p>
        ) : filteredTickets.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm text-ink-500">No tickets found.</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-xs uppercase tracking-wide text-ink-500">
                <th className="px-5 py-3 font-medium">Subject</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Category</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Priority</th>
                <th className="hidden px-5 py-3 font-medium lg:table-cell">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filteredTickets.map((ticket) => (
                <tr key={ticket._id || ticket.id} className="hover:bg-ink-50">
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/tickets/${ticket._id || ticket.id}`}
                      className="font-medium text-ink-900 hover:text-brand-600"
                    >
                      {ticket.subject}
                    </Link>
                  </td>
                  <td className="hidden px-5 py-3.5 text-ink-500 md:table-cell">
                    {ticket.category || '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge className={STATUS_STYLES[ticket.status] || STATUS_STYLES.open}>
                      {ticket.status?.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="hidden px-5 py-3.5 sm:table-cell">
                    <Badge className={PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.low}>
                      {ticket.priority}
                    </Badge>
                  </td>
                  <td className="hidden px-5 py-3.5 text-ink-500 lg:table-cell">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  )
}
