import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import authRoutes from './routes/authRoutes.js'
import ticketRoutes from './routes/ticketRoutes.js'
import adminTicketRoutes from './routes/adminTicketRoutes.js'
import { errorHandler } from './middleware/errorHandler.js'

// load env variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const MONGODB_URI = process.env.MONGODB_URI
const JWT_SECRET = process.env.JWT_SECRET

// stop server if required env is missing
if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Copy .env.example to .env and configure MongoDB.')
  process.exit(1)
}

if (!JWT_SECRET) {
  console.error('JWT_SECRET is not set. Copy .env.example to .env and add a secure secret.')
  process.exit(1)
}

// allowed frontend origins
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : true

// allow frontend requests and parse json body
app.use(cors({ origin: allowedOrigins }))
app.use(express.json())

// auth routes
app.use('/api/v1/auth', authRoutes)

// ticket routes
app.use('/api/v1/tickets', ticketRoutes)

// admin ticket routes
app.use('/api/v1/admin/tickets', adminTicketRoutes)

// health check
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'ok' })
})

// unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// handle unexpected errors
app.use(errorHandler)

// connect to mongo then start server
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB')
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1)
  })
