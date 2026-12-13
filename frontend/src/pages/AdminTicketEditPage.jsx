import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, AlertTriangle } from 'lucide-react'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Spinner from '../components/common/Spinner'
import { adminTicketService } from '../services/adminTicket.service'
import { STATUS_STYLES, TICKET_STATUS } from '../utils/constants'
import { usePageTitle } from '../hooks/usePageTitle'

const STATUS_OPTIONS = [
  { value: TICKET_STATUS.OPEN, label: 'Open' },
  { value: TICKET_STATUS.IN_PROGRESS, label: 'In progress' },
  { value: TICKET_STATUS.RESOLVED, label: 'Resolved' },
]

export default function AdminTicketEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  usePageTitle('Edit Ticket Status')
  const [ticket, setTicket] = useState(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    adminTicketService
      .getById(id)
      .then((data) => {
        const t = data.ticket || data
        setTicket(t)
        setStatus(t.status)
      })
      .catch((err) => setError(err.response?.data?.message || 'Ticket not found.'))
      .finally(() => setLoading(false))
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!status || status === ticket.status) {
      navigate(`/admin/tickets/${id}`)
      return
    }
    setSaving(true)
    setError('')
    try {
      await adminTicketService.updateStatus(id, status)
      navigate(`/admin/tickets/${id}`)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update ticket status.')
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-7 w-7" />
      </div>
    )
  }

  if (error && !ticket) {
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
          <p className="mt-3 text-sm text-ink-500">{error}</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl">
      <Link
        to={`/admin/tickets/${id}`}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
      >
        <ArrowLeft size={15} /> Back to ticket
      </Link>

      <h1 className="text-2xl font-semibold text-ink-900">Edit ticket status</h1>
      <p className="mt-1 text-sm text-ink-500">{ticket.subject}</p>

      <Card className="mt-6 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-ink-700">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-medium ring-1 ring-inset focus:outline-none focus:ring-2 focus:ring-brand-500/20 ${STATUS_STYLES[status] || ''}`}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
            <Link
              to={`/admin/tickets/${id}`}
              className="text-sm font-medium text-ink-500 hover:text-ink-800"
            >
              Cancel
            </Link>
          </div>
        </form>
      </Card>
    </div>
  )
}
