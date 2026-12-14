import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Menu, Search, LogOut } from 'lucide-react'
import { authService } from '../../services/auth.service'
import { clearSession, getStoredUser } from '../../utils/auth'

export default function Navbar({ onMenuClick }) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const user = getStoredUser()

  const handleSearch = (e) => {
    e.preventDefault()
    const q = search.trim()
    const base = user?.role === 'admin' ? '/admin' : '/tickets'
    navigate(q ? `${base}?search=${encodeURIComponent(q)}` : base)
  }

  const handleLogout = async () => {
    try {
      await authService.logout()
    } catch {
      // Backend may be unreachable; clear local session regardless.
    } finally {
      clearSession()
      navigate('/login')
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-ink-200 bg-white/80 px-4 backdrop-blur lg:px-8">
      <button
        className="rounded-lg p-2 text-ink-500 hover:bg-ink-100 lg:hidden"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <form onSubmit={handleSearch} className="relative hidden flex-1 max-w-md sm:block">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tickets..."
          className="h-9 w-full rounded-lg border border-ink-200 bg-ink-50 pl-9 pr-3 text-sm text-ink-800 placeholder:text-ink-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </form>

      <div className="ml-auto flex items-center gap-1">
        <button
          className="relative rounded-lg p-2 text-ink-500 hover:bg-ink-100"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-600" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-ink-100"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">
              {user?.username?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <span className="hidden text-sm font-medium text-ink-800 md:block">
              {user?.username || 'Account'}
            </span>
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-ink-200 bg-white py-1.5 shadow-lg">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-ink-700 hover:bg-ink-50"
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
