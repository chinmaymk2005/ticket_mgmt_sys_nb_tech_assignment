import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from '../models/User.js'
import Ticket from '../models/Ticket.js'

// load env variables
dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Copy .env.example to .env and configure MongoDB.')
  process.exit(1)
}

// demo credentials (documented in README)
const ADMIN = {
  username: 'admin',
  password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
  role: 'admin',
}

const DEMO_USERS = [
  { username: 'alice', password: 'Demo@1234' },
  { username: 'bob', password: 'Demo@1234' },
  { username: 'carol', password: 'Demo@1234' },
]

const SAMPLE_TICKETS = [
  {
    title: 'Cannot reset my password',
    description: 'I requested a password reset twice but never received the email. Please check if reset emails are being sent correctly.',
    priority: 'high',
    status: 'open',
    category: 'Account Access',
    creator: 'alice',
    daysAgo: 1,
  },
  {
    title: 'Billing invoice shows wrong amount',
    description: 'The invoice for last month shows a charge that does not match my plan. I would like it corrected.',
    priority: 'urgent',
    status: 'in_progress',
    category: 'Billing',
    creator: 'bob',
    daysAgo: 2,
  },
  {
    title: 'Dashboard charts not loading',
    description: 'The analytics charts on the dashboard stay blank after login. Happens on both Chrome and Firefox.',
    priority: 'medium',
    status: 'open',
    category: 'Technical Issue',
    creator: 'carol',
    daysAgo: 3,
  },
  {
    title: 'Request: dark mode for reports',
    description: 'It would be great to have a dark mode option when viewing generated reports.',
    priority: 'low',
    status: 'resolved',
    category: 'Feature Request',
    creator: 'alice',
    daysAgo: 5,
  },
  {
    title: 'Login page freezes on mobile',
    description: 'On my phone the login page becomes unresponsive after entering credentials.',
    priority: 'high',
    status: 'in_progress',
    category: 'Technical Issue',
    creator: 'bob',
    daysAgo: 4,
  },
  {
    title: 'Question about team seats pricing',
    description: 'How does pricing work when adding more seats mid-cycle?',
    priority: 'low',
    status: 'resolved',
    category: 'General Inquiry',
    creator: 'carol',
    daysAgo: 7,
  },
  {
    title: 'Export to CSV fails for large datasets',
    description: 'Exporting more than 10k rows results in a timeout error with no file downloaded.',
    priority: 'urgent',
    status: 'open',
    category: 'Technical Issue',
    creator: 'alice',
    daysAgo: 1,
  },
  {
    title: 'SSO integration documentation',
    description: 'Do you have a guide for setting up SAML SSO with our identity provider?',
    priority: 'medium',
    status: 'resolved',
    category: 'General Inquiry',
    creator: 'bob',
    daysAgo: 9,
  },
]

// create user only if username does not exist
const ensureUser = async ({ username, password, role = 'user' }) => {
  const existing = await User.findOne({ username })
  if (existing) {
    console.log(`User "${username}" already exists, skipping.`)
    return existing
  }
  const user = await User.create({ username, password, role })
  console.log(`Created user "${username}" (${role}).`)
  return user
}

const seed = async () => {
  await mongoose.connect(MONGODB_URI)
  console.log('Connected to MongoDB')

  const admin = await ensureUser(ADMIN)
  const demoUsers = []
  for (const u of DEMO_USERS) {
    demoUsers.push(await ensureUser(u))
  }

  const userByUsername = new Map([[admin.username, admin], ...demoUsers.map((u) => [u.username, u])])

  for (const t of SAMPLE_TICKETS) {
    const creator = userByUsername.get(t.creator)
    const exists = await Ticket.findOne({ title: t.title, creator: creator._id })
    if (exists) {
      console.log(`Ticket "${t.title}" already exists, skipping.`)
      continue
    }
    const createdAt = new Date(Date.now() - t.daysAgo * 24 * 60 * 60 * 1000)
    await Ticket.create({
      title: t.title,
      description: t.description,
      priority: t.priority,
      status: t.status,
      category: t.category,
      creator: creator._id,
      createdAt,
      updatedAt: createdAt,
    })
    console.log(`Created ticket "${t.title}".`)
  }

  console.log('Seed complete.')
  await mongoose.disconnect()
}

seed().catch((error) => {
  console.error('Seed failed:', error)
  process.exit(1)
})
