import { Router } from 'express'
import {
  registerUser,
  loginUser,
  logoutUser,
  getMe,
} from '../controllers/authController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'

const router = Router()

// create new user account
router.post('/register', registerUser)

// login user and return token
router.post('/login', loginUser)

// logout user
router.post('/logout', logoutUser)

// get current user from token
router.get('/me', authMiddleware, getMe)

export default router
