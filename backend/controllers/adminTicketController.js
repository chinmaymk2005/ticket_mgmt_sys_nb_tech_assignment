import Ticket from '../models/Ticket.js'

const ALLOWED_PRIORITIES = ['low', 'medium', 'high', 'urgent']
const ALLOWED_STATUSES = ['open', 'in_progress', 'resolved', 'closed']
// admin can only move tickets between these statuses
const ADMIN_ALLOWED_STATUSES = ['open', 'in_progress', 'resolved']

// escape special regex chars so search text is treated literally
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const getAllTickets = async (req, res) => {
  try {
    // admin sees tickets from all users
    const filter = {}

    // optional status filter from query
    if (req.query.status) {
      const status = String(req.query.status).trim().toLowerCase()
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid status filter' })
      }
      filter.status = status
    }

    // optional priority filter from query
    if (req.query.priority) {
      const priority = String(req.query.priority).trim().toLowerCase()
      if (!ALLOWED_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid priority filter' })
      }
      filter.priority = priority
    }

    // optional title search from query
    if (req.query.search) {
      const search = String(req.query.search).trim()
      if (search) {
        filter.title = { $regex: escapeRegex(search), $options: 'i' }
      }
    }

    // include creator details so admin knows who created each ticket
    const tickets = await Ticket.find(filter)
      .populate('creator', 'username role')
      .sort({ createdAt: -1 })

    return res.status(200).json({ tickets })
  } catch (error) {
    console.error('Admin get tickets error:', error)
    return res.status(500).json({ message: 'Unable to fetch tickets' })
  }
}

export const getTicketById = async (req, res) => {
  try {
    // admin can view any ticket by its id
    const ticket = await Ticket.findById(req.params.id).populate('creator', 'username role')

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    return res.status(200).json({ ticket })
  } catch (error) {
    // invalid id format
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    console.error('Admin get ticket error:', error)
    return res.status(500).json({ message: 'Unable to fetch ticket' })
  }
}

export const updateTicketStatus = async (req, res) => {
  try {
    const { status } = req.body || {}

    // check required status
    if (typeof status !== 'string' || !status.trim()) {
      return res.status(400).json({ message: 'Status is required' })
    }

    const normalizedStatus = status.trim().toLowerCase()

    // only allowed admin statuses
    if (!ADMIN_ALLOWED_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({ message: 'Status must be open, in_progress, or resolved' })
    }

    // admin can update any ticket, not only own tickets
    const ticket = await Ticket.findById(req.params.id)

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    ticket.status = normalizedStatus
    await ticket.save()
    await ticket.populate('creator', 'username role')

    return res.status(200).json({
      message: 'Ticket status updated successfully',
      ticket,
    })
  } catch (error) {
    // invalid id format
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    console.error('Admin update ticket status error:', error)
    return res.status(500).json({ message: 'Unable to update ticket status' })
  }
}
