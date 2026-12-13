import Ticket from '../models/Ticket.js'

const ALLOWED_PRIORITIES = ['low', 'medium', 'high']
const ALLOWED_STATUSES = ['open', 'in_progress', 'resolved', 'closed']

export const createTicket = async (req, res) => {
  try {
    const { title, subject, description, priority, category } = req.body || {}
    const ticketTitle = title || subject

    // check required fields
    if (typeof ticketTitle !== 'string' || !ticketTitle.trim()) {
      return res.status(400).json({ message: 'Title is required' })
    }

    if (ticketTitle.trim().length > 120) {
      return res.status(400).json({ message: 'Title must be 120 characters or less' })
    }

    if (typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ message: 'Description is required' })
    }

    // priority is optional but must be valid
    const normalizedPriority = typeof priority === 'string' ? priority.trim().toLowerCase() : priority
    if (normalizedPriority && !ALLOWED_PRIORITIES.includes(normalizedPriority)) {
      return res.status(400).json({ message: 'Priority must be low, medium, or high' })
    }

    // save ticket for current user
    const ticket = await Ticket.create({
      title: ticketTitle.trim(),
      description: description.trim(),
      priority: normalizedPriority || 'medium',
      category: typeof category === 'string' && category.trim() ? category.trim() : undefined,
      creator: req.user._id,
    })

    return res.status(201).json({
      message: 'Ticket created successfully',
      ticket,
    })
  } catch (error) {
    // mongoose validation failures are client errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }

    console.error('Create ticket error:', error)
    return res.status(500).json({ message: 'Unable to create ticket' })
  }
}

export const getTickets = async (req, res) => {
  try {
    // always show only current user's tickets
    const filter = { creator: req.user._id }

    // optional status filter from query
    if (req.query.status) {
      const status = String(req.query.status).trim().toLowerCase()
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid status filter' })
      }
      filter.status = status
    }

    const tickets = await Ticket.find(filter).sort({ createdAt: -1 })
    return res.status(200).json({ tickets })
  } catch (error) {
    console.error('Get tickets error:', error)
    return res.status(500).json({ message: 'Unable to fetch tickets' })
  }
}

export const getTicketById = async (req, res) => {
  try {
    // creator check prevents accessing other users' tickets
    const ticket = await Ticket.findOne({
      _id: req.params.id,
      creator: req.user._id,
    })

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    return res.status(200).json({ ticket })
  } catch (error) {
    // invalid id format
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    console.error('Get ticket error:', error)
    return res.status(500).json({ message: 'Unable to fetch ticket' })
  }
}

export const updateTicket = async (req, res) => {
  try {
    // only owner can update, and only open tickets
    const ticket = await Ticket.findOne({
      _id: req.params.id,
      creator: req.user._id,
    })

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    if (ticket.status !== 'open') {
      return res.status(403).json({ message: 'Ticket can be updated only when status is open' })
    }

    const { title, subject, description, priority } = req.body || {}
    const update = {}

    // title or subject can be updated
    const hasTitle = title !== undefined || subject !== undefined
    const nextTitle = title !== undefined ? title : subject
    if (hasTitle) {
      if (typeof nextTitle !== 'string' || !nextTitle.trim()) {
        return res.status(400).json({ message: 'Title is required' })
      }
      if (nextTitle.trim().length > 120) {
        return res.status(400).json({ message: 'Title must be 120 characters or less' })
      }
      update.title = nextTitle.trim()
    }

    // description can be updated
    if (description !== undefined) {
      if (typeof description !== 'string' || !description.trim()) {
        return res.status(400).json({ message: 'Description is required' })
      }
      update.description = description.trim()
    }

    // priority can be updated
    if (priority !== undefined) {
      const normalizedPriority = typeof priority === 'string' ? priority.trim().toLowerCase() : priority
      if (!ALLOWED_PRIORITIES.includes(normalizedPriority)) {
        return res.status(400).json({ message: 'Priority must be low, medium, or high' })
      }
      update.priority = normalizedPriority
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' })
    }

    Object.assign(ticket, update)
    await ticket.save()

    return res.status(200).json({
      message: 'Ticket updated successfully',
      ticket,
    })
  } catch (error) {
    // invalid id format
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    // mongoose validation failures are client errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message })
    }

    console.error('Update ticket error:', error)
    return res.status(500).json({ message: 'Unable to update ticket' })
  }
}

export const deleteTicket = async (req, res) => {
  try {
    // only owner can delete, and only open tickets
    const ticket = await Ticket.findOne({
      _id: req.params.id,
      creator: req.user._id,
    })

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    if (ticket.status !== 'open') {
      return res.status(403).json({ message: 'Ticket can be deleted only when status is open' })
    }

    await ticket.deleteOne()

    return res.status(200).json({ message: 'Ticket deleted successfully' })
  } catch (error) {
    // invalid id format
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Ticket not found' })
    }

    console.error('Delete ticket error:', error)
    return res.status(500).json({ message: 'Unable to delete ticket' })
  }
}
