'use client'

import { useState } from 'react'
import { useLogin } from '@/hooks/useAuth'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Bot } from 'lucide-react'

const DEMO_USERS = [
  { email: 'alice@acme.com', label: 'Alice (Admin) — Acme Corp' },
  { email: 'bob@acme.com', label: 'Bob (Member) — Acme Corp' },
  { email: 'carol@globex.com', label: 'Carol (Admin) — Globex Inc' },
  { email: 'dave@globex.com', label: 'Dave (Member) — Globex Inc' },
]

interface Props {
  onSuccess: () => void
}

export function LoginForm({ onSuccess }: Props) {
  const [email, setEmail] = useState('')
  const login = useLogin()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login.mutateAsync(email)
      onSuccess()
    } catch {

    }
  }

  const handleDemoLogin = async (demoEmail: string) => {
    setEmail(demoEmail)
    try {
      await login.mutateAsync(demoEmail)
      onSuccess()
    } catch {
      
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-md" data-testid="login-form">
        <div className="rounded-2xl bg-white p-8 shadow-xl">
          
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600">
              <Bot className="h-8 w-8 text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">AI Assistant</h1>
              <p className="text-sm text-gray-500">Multi-tenant platform</p>
            </div>
          </div>

        
          <div className="mb-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-500">
              Quick login (demo)
            </p>
            <div className="grid gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.email}
                  onClick={() => handleDemoLogin(u.email)}
                  disabled={login.isPending}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-left text-sm text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs text-gray-400">
              <span className="bg-white px-2">or enter email</span>
            </div>
          </div>

        
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              required
            />
            <button
              type="submit"
              disabled={login.isPending || !email}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {login.isPending ? <LoadingSpinner size="sm" /> : null}
              Sign in
            </button>
          </form>

          {login.error && (
            <p className="mt-3 text-center text-sm text-red-600">{login.error.message}</p>
          )}
        </div>
      </div>
    </div>
  )
}
