import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// check bearer token and attach user to request
export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    // token must come in Authorization header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication token is required' })
    }

    const token = authHeader.split(' ')[1]

    // verify jwt token
    let decoded
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token' })
    }

    if (!decoded?.id) {
      return res.status(401).json({ message: 'Invalid token payload' })
    }

    // get user from token id
    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({ message: 'User not found' })
    }

    // make user available in next route/controller
    req.user = user
    next()
  } catch (error) {
    console.error('Auth middleware error:', error)
    return res.status(500).json({ message: 'Authentication failed' })
  }
}
