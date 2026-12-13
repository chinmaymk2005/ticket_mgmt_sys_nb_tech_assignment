import { Router } from 'express'
import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
} from '../controllers/ticketController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'

const router = Router()

// create ticket for logged-in user
router.post('/', authMiddleware, createTicket)

// get logged-in user's tickets
router.get('/', authMiddleware, getTickets)

// get one ticket owned by logged-in user
router.get('/:id', authMiddleware, getTicketById)

// update own open ticket
router.patch('/:id', authMiddleware, updateTicket)

// delete own open ticket
router.delete('/:id', authMiddleware, deleteTicket)

export default router;
