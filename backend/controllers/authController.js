import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// only send safe user fields to frontend
const getSafeUser = (user) => ({
  id: user._id,
  username: user.username,
  role: user.role,
})

export const registerUser = async (req, res) => {
  try {
    const { username, password } = req.body || {}

    // check required fields
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Username and password are required',
      })
    }

    // clean username
    const normalizedUsername = username.trim().toLowerCase()

    // basic length checks
    if (normalizedUsername.length < 3 || normalizedUsername.length > 30) {
      return res.status(400).json({ message: 'Username must be between 3 and 30 characters' })
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' })
    }

    // username should not already exist
    const existingUser = await User.findOne({ username: normalizedUsername })
    if (existingUser) {
      return res.status(409).json({ message: 'Username is already taken' })
    }

    // save new user
    const user = await User.create({
      username: normalizedUsername,
      password,
    })

    return res.status(201).json({
      message: 'User registered successfully',
      user: getSafeUser(user),
    })
  } catch (error) {
    // handle duplicate username race condition
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Username is already taken' })
    }

    console.error('Registration error:', error)
    return res.status(500).json({ message: 'Unable to register user' })
  }
}

export const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body || {}

    // check required fields
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Username and password are required',
      })
    }

    // find user and include password for checking
    const normalizedUsername = username.trim().toLowerCase()
    const user = await User.findOne({ username: normalizedUsername }).select('+password')

    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' })
    }

    // check password
    const passwordMatches = await bcrypt.compare(password, user.password)
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid username or password' })
    }

    // create jwt token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    )

    return res.status(200).json({
      token,
      user: getSafeUser(user),
    })
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ message: 'Unable to login' })
  }
}

export const logoutUser = (req, res) => {
  return res.status(200).json({ message: 'Logged out successfully' })
}

export const getMe = (req, res) => {
  // req.user is attached by auth middleware
  return res.status(200).json({ user: getSafeUser(req.user) })
}
