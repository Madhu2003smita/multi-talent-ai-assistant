'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { LoginForm } from '@/components/auth/LoginForm'
import { LoadingPage } from '@/components/ui/LoadingSpinner'

export default function HomePage() {
  const { data, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (data?.project?.slug) {
      router.replace(`/projects/${data.project.slug}/chat`)
    }
  }, [data, router])

  if (isLoading) return <LoadingPage />

  if (data) return <LoadingPage /> // redirecting

  return <LoginForm onSuccess={() => router.refresh()} />
}
