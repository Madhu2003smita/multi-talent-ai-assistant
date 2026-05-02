'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { SessionUser, Project } from '@/types'

interface AuthData {
  user: SessionUser
  project: Project
}

async function fetchMe(): Promise<AuthData> {
  const res = await fetch('/api/auth/me')
  if (!res.ok) throw new Error('Not authenticated')
  const json = await res.json()
  return json.data
}

export function useAuth() {
  return useQuery<AuthData, Error>({
    queryKey: ['auth', 'me'],
    queryFn: fetchMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (email: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Login failed')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth'] })
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      await fetch('/api/auth/logout', { method: 'POST' })
    },
    onSuccess: () => {
      queryClient.clear()
    },
  })
}
