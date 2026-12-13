import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Spinner from '../components/common/Spinner'
import { ticketService } from '../services/ticket.service'
import { TICKET_CATEGORIES, TICKET_PRIORITY } from '../utils/constants'
import { usePageTitle } from '../hooks/usePageTitle'

export default function CreateTicketPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  usePageTitle(editing ? 'Edit Ticket' : 'New Ticket')
  const navigate = useNavigate()
  const [form, setForm] = useState({
    subject: '',
    description: '',
    category: TICKET_CATEGORIES[0],
    priority: TICKET_PRIORITY.MEDIUM,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingTicket, setLoadingTicket] = useState(editing)

  // edit mode: load ticket and prefill the form
  useEffect(() => {
    if (!id) return
    ticketService
      .getById(id)
      .then((data) => {
        const t = data.ticket || data
        setForm({
          subject: t.subject || t.title || '',
          description: t.description || '',
          category: t.category || TICKET_CATEGORIES[0],
          priority: t.priority || TICKET_PRIORITY.MEDIUM,
        })
      })
      .catch(() => setError('Could not load ticket.'))
      .finally(() => setLoadingTicket(false))
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (editing) {
        await ticketService.update(id, {
          subject: form.subject,
          description: form.description,
          priority: form.priority,
        })
        navigate(`/tickets/${id}`)
      } else {
        const data = await ticketService.create(form)
        navigate(`/tickets/${data.ticket?._id || data._id || data.id}`)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save ticket. Please try again.')
      setLoading(false)
    }
  }

  if (loadingTicket) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-7 w-7" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
      >
        <ArrowLeft size={15} /> Back
      </button>

      <h1 className="text-2xl font-semibold text-ink-900">
        {editing ? 'Edit ticket' : 'Create a ticket'}
      </h1>
      <p className="mt-1 text-sm text-ink-500">
        {editing
          ? 'Update the subject, priority and description.'
          : 'Describe your issue and our team will get back to you.'}
      </p>

      <Card className="mt-6 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <Input
            label="Subject"
            name="subject"
            required
            maxLength={120}
            placeholder="Brief summary of the issue"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">
              Category
            </label>
            <select
              value={form.category}
              disabled={editing}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:bg-ink-50 disabled:text-ink-400"
            >
              {TICKET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Priority</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Object.values(TICKET_PRIORITY).map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setForm({ ...form, priority: p })}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-colors ${
                    form.priority === p
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-ink-200 bg-white text-ink-600 hover:bg-ink-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-ink-700">
              Description
            </label>
            <textarea
              id="description"
              required
              rows={6}
              placeholder="Provide as much detail as possible — steps to reproduce, error messages, screenshots links, etc."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-ink-100 pt-5">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving…' : editing ? 'Save changes' : 'Submit ticket'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
