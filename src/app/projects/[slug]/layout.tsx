'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { LoadingPage } from '@/components/ui/LoadingSpinner'

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { slug: string }
}) {
  const { data, isLoading, error } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && (error || !data)) {
      router.replace('/')
    }
    // Redirect if user is in wrong project
    if (data && data.project.slug !== params.slug) {
      router.replace(`/projects/${data.project.slug}/chat`)
    }
  }, [data, isLoading, error, router, params.slug])

  if (isLoading) return <LoadingPage />
  if (!data) return null

  return <>{children}</>
}
