import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  TicketPlus,
  Tickets,
  Users,
  LifeBuoy,
} from 'lucide-react'
import { getStoredUser } from '../../utils/auth'

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/tickets/new', label: 'New Ticket', icon: TicketPlus },
  { to: '/tickets', label: 'My Tickets', icon: Tickets },
]

const adminItems = [
  { to: '/admin', label: 'Admin Dashboard', icon: Users, end: true },
]

function NavItem({ to, label, icon: Icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-white/10 text-white'
            : 'text-ink-300 hover:bg-white/5 hover:text-white'
        }`
      }
    >
      <Icon size={17} strokeWidth={1.8} className="shrink-0" />
      {label}
    </NavLink>
  )
}

export default function Sidebar({ open, onClose }) {
  const user = getStoredUser()
  const isAdmin = user?.role === 'admin'

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-ink-950/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink-950 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
            <LifeBuoy size={17} className="text-white" strokeWidth={2} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">NeuralBits</p>
            <p className="text-[11px] text-ink-400">Support Desk</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Workspace
          </p>
          {navItems.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}

          {isAdmin && (
            <>
              <p className="px-3 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Administration
              </p>
              {adminItems.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}
            </>
          )}
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600/20 text-sm font-semibold text-brand-300">
              {user?.username?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {user?.username || 'User'}
              </p>
              <p className="truncate text-xs text-ink-400">{user?.email || ''}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
