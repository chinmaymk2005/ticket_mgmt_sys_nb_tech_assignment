import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, Tag, AlertTriangle, Pencil, Trash2 } from 'lucide-react'
import Card from '../components/common/Card'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import { ticketService } from '../services/ticket.service'
import { STATUS_STYLES, PRIORITY_STYLES } from '../utils/constants'
import { usePageTitle } from '../hooks/usePageTitle'

export default function TicketDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  usePageTitle('Ticket Details')
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    setLoading(true)
    ticketService
      .getById(id)
      .then((data) => setTicket(data.ticket || data))
      .catch((err) => setError(err.response?.data?.message || 'Ticket not found.'))
      .finally(() => setLoading(false))
  }, [id])

  // delete ticket after confirmation, then go back to list
  const handleDelete = async () => {
    if (!window.confirm('Delete this ticket? This cannot be undone.')) return
    setDeleting(true)
    setActionError('')
    try {
      await ticketService.remove(ticket._id || id)
      navigate('/tickets')
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not delete ticket.')
      setDeleting(false)
    }
  }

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
          to="/tickets"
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
        to="/tickets"
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
      >
        <ArrowLeft size={15} /> Back to tickets
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-ink-400">#{ticket.ticketNumber || id}</span>
            <Badge className={STATUS_STYLES[ticket.status] || STATUS_STYLES.open}>
              {ticket.status?.replace('_', ' ')}
            </Badge>
            <Badge className={PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.low}>
              {ticket.priority} priority
            </Badge>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-ink-900">{ticket.subject}</h1>
          <p className="mt-1 flex items-center gap-3 text-xs text-ink-500">
            <span className="flex items-center gap-1">
              <Tag size={12} /> {ticket.category || 'General'}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={12} /> Opened{' '}
              {new Date(ticket.createdAt).toLocaleString()}
            </span>
          </p>
        </div>

        {/* backend allows edit/delete only for open tickets */}
        {ticket.status === 'open' && (
          <div className="flex items-center gap-2">
            <Link to={`/tickets/${ticket._id || id}/edit`}>
              <Button variant="secondary" size="sm">
                <Pencil size={14} /> Edit
              </Button>
            </Link>
            <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleting}>
              <Trash2 size={14} /> {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </div>
        )}
      </div>

      {actionError && (
        <p className="mt-3 text-sm text-rose-600">{actionError}</p>
      )}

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
