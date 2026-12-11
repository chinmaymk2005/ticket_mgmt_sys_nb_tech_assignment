import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LifeBuoy, ArrowRight } from 'lucide-react'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import { authService } from '../services/auth.service'
import { setSession } from '../utils/auth'
import { usePageTitle } from '../hooks/usePageTitle'

export default function LoginPage() {
  usePageTitle('Sign in')
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await authService.login(form)
      setSession({ token: data.token, user: data.user })
      navigate(data.user?.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to sign in. Check your credentials or try again later.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-ink-50">
      <div className="hidden w-[46%] flex-col justify-between bg-ink-950 p-12 lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
            <LifeBuoy size={18} className="text-white" />
          </div>
          <span className="text-base font-semibold text-white">NeuralBits</span>
        </div>
        <div>
          <h1 className="text-3xl font-semibold leading-tight text-white">
            Support, beautifully organized.
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-400">
            Track, triage, and resolve customer tickets in one calm, fast workspace
            built for support teams.
          </p>
        </div>
        <p className="text-xs text-ink-500">NeuralBits Support Desk</p>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
                <LifeBuoy size={18} className="text-white" />
              </div>
              <span className="text-base font-semibold text-ink-900">NeuralBits</span>
            </div>
          </div>

          <h2 className="text-2xl font-semibold text-ink-900">Welcome back</h2>
          <p className="mt-1 text-sm text-ink-500">
            Sign in to your support workspace
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}
            <Input
              label="Email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
              {!loading && <ArrowRight size={15} />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            No account?{' '}
            <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
