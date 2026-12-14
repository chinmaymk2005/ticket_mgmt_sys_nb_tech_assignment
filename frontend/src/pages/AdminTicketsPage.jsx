import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Spinner from '../components/common/Spinner'
import { adminTicketService } from '../services/adminTicket.service'
import { STATUS_STYLES, PRIORITY_STYLES, TICKET_STATUS, TICKET_PRIORITY } from '../utils/constants'
import { usePageTitle } from '../hooks/usePageTitle'

const FILTERS = [
  { value: '', label: 'All' },
  { value: TICKET_STATUS.OPEN, label: 'Open' },
  { value: TICKET_STATUS.IN_PROGRESS, label: 'In progress' },
  { value: TICKET_STATUS.RESOLVED, label: 'Resolved' },
  { value: TICKET_STATUS.CLOSED, label: 'Closed' },
]

const PRIORITY_FILTERS = [
  { value: '', label: 'All priorities' },
  { value: TICKET_PRIORITY.LOW, label: 'Low' },
  { value: TICKET_PRIORITY.MEDIUM, label: 'Medium' },
  { value: TICKET_PRIORITY.HIGH, label: 'High' },
]

export default function AdminTicketsPage() {
  usePageTitle('All Tickets')
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [searchParams] = useSearchParams()
  const urlSearch = searchParams.get('search') ?? ''
  const [search, setSearch] = useState(urlSearch)
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // keep the search box in sync when the navbar search navigates here with ?search=
  useEffect(() => {
    setSearch(urlSearch)
  }, [urlSearch])

  // debounce search input so we don't call the API on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    setLoading(true)
    setError('')
    const params = {}
    if (status) params.status = status
    if (priority) params.priority = priority
    if (debouncedSearch) params.search = debouncedSearch

    adminTicketService
      .list(params)
      .then((data) => setTickets(data.tickets || data || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load tickets.'))
      .finally(() => setLoading(false))
  }, [status, priority, debouncedSearch])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-ink-500">
          All support tickets across all users.
        </p>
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

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="h-9 rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          {PRIORITY_FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        <div className="relative ml-auto">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title..."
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
        ) : tickets.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-ink-500">No tickets found.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-xs uppercase tracking-wide text-ink-500">
                <th className="px-5 py-3 font-medium">Subject</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Requester</th>
                <th className="hidden px-5 py-3 font-medium md:table-cell">Category</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Priority</th>
                <th className="hidden px-5 py-3 font-medium lg:table-cell">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {tickets.map((ticket) => (
                <tr key={ticket._id || ticket.id} className="hover:bg-ink-50">
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/admin/tickets/${ticket._id || ticket.id}`}
                      className="font-medium text-ink-900 hover:text-brand-600"
                    >
                      {ticket.subject}
                    </Link>
                  </td>
                  <td className="hidden px-5 py-3.5 text-ink-500 md:table-cell">
                    {ticket.creator?.username || 'Unknown'}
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
