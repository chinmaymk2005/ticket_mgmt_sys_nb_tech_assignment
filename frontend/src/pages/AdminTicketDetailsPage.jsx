import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, Tag, AlertTriangle, Pencil } from 'lucide-react'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import { adminTicketService } from '../services/adminTicket.service'
import { STATUS_STYLES, PRIORITY_STYLES } from '../utils/constants'
import { usePageTitle } from '../hooks/usePageTitle'

export default function AdminTicketDetailsPage() {
  const { id } = useParams()
  usePageTitle('Ticket Details')
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    adminTicketService
      .getById(id)
      .then((data) => setTicket(data.ticket || data))
      .catch((err) => setError(err.response?.data?.message || 'Ticket not found.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-7 w-7" />
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <div className="mx-auto max-w-3xl">
        <Link
          to="/admin"
          className="mb-4 flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
        >
          <ArrowLeft size={15} /> Back to tickets
        </Link>
        <Card className="p-10 text-center">
          <AlertTriangle size={28} className="mx-auto text-ink-300" />
          <p className="mt-3 text-sm text-ink-500">{error || 'Ticket not found.'}</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/admin"
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
      >
        <ArrowLeft size={15} /> Back to tickets
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-ink-400">#{ticket._id}</span>
            <Badge className={STATUS_STYLES[ticket.status] || STATUS_STYLES.open}>
              {ticket.status?.replace('_', ' ')}
            </Badge>
            <Badge className={PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.low}>
              {ticket.priority} priority
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-ink-900">{ticket.subject}</h1>
          <p className="mt-1 flex items-center gap-3 text-xs text-ink-500">
            <span>Requester: {ticket.creator?.username || 'Unknown'}</span>
            <span className="flex items-center gap-1">
              <Tag size={12} /> {ticket.category || 'General'}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={12} /> Opened{' '}
              {new Date(ticket.createdAt).toLocaleString()}
            </span>
          </p>
        </div>

        <Link to={`/admin/tickets/${ticket._id}/edit`}>
          <Button variant="secondary" size="sm">
            <Pencil size={14} /> Edit status
          </Button>
        </Link>
      </div>

      <Card className="mt-6">
        <div className="border-b border-ink-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-ink-900">Description</h2>
        </div>
        <p className="whitespace-pre-wrap px-6 py-5 text-sm leading-relaxed text-ink-700">
          {ticket.description}
        </p>
      </Card>
    </div>
  )
}
