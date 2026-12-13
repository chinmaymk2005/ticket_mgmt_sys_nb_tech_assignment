import { Router } from 'express'
import {
  getAllTickets,
  getTicketById,
  updateTicketStatus,
} from '../controllers/adminTicketController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { authorize } from '../middleware/authorizeMiddleware.js'

const router = Router()

// admin only routes below

// get all tickets with filters and creator details
router.get('/', authMiddleware, authorize('admin'), getAllTickets)

// get one ticket by id (any user)
router.get('/:id', authMiddleware, authorize('admin'), getTicketById)

// update ticket status by admin
router.patch('/:id/status', authMiddleware, authorize('admin'), updateTicketStatus)

export default router
