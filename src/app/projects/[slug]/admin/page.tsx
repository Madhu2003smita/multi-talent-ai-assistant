'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth, useLogout } from '@/hooks/useAuth'
import { useDashboard } from '@/hooks/useDashboard'
import { useProductInstances } from '@/hooks/useProductInstances'
import { DashboardRenderer } from '@/components/dashboard/DashboardRenderer'
import { IntegrationPanel } from '@/components/dashboard/IntegrationPanel'
import { LoadingPage } from '@/components/ui/LoadingSpinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { EmptyState } from '@/components/ui/EmptyState'
import { ArrowLeft, LayoutDashboard, RefreshCw, LogOut } from 'lucide-react'

export default function AdminDashboardPage({ params }: { params: { slug: string } }) {
  const { data: auth } = useAuth()
  const { data, isLoading, error, refetch } = useDashboard(params.slug)
  const { data: productInstances = [] } = useProductInstances(params.slug)
  const logout = useLogout()
  const router = useRouter()

  const handleLogout = async () => {
    await logout.mutateAsync()
    router.replace('/')
  }

  
  useEffect(() => {
    if (auth && auth.user.role !== 'admin') {
      router.replace(`/projects/${params.slug}/chat`)
    }
  }, [auth, router, params.slug])

  if (auth?.user.role !== 'admin') return null

  return (
    <div className="min-h-screen bg-gray-50" data-testid="admin-dashboard">
      
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href={`/projects/${params.slug}/chat`}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Chat
            </Link>
            <div className="h-4 w-px bg-gray-300" />
            <div className="flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5 text-blue-600" />
              <h1 className="text-lg font-semibold text-gray-900">Admin Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{auth?.user?.name} · {auth?.project?.name}</span>
            <button
              onClick={() => refetch()}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              onClick={handleLogout}
              disabled={logout.isPending}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
              data-testid="admin-logout-button"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {isLoading ? (
          <LoadingPage />
        ) : error ? (
          <ErrorMessage message={error.message} retry={refetch} />
        ) : !data ? (
          <EmptyState title="No dashboard data" description="Could not load dashboard configuration" />
        ) : (
          <>
            
            {data.config && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">{data.config.title}</h2>
                {data.config.description && (
                  <p className="mt-1 text-gray-500">{data.config.description}</p>
                )}
                <p className="mt-2 text-xs text-gray-400">
                  Layout driven by MongoDB · Last updated:{' '}
                  {data.config.updatedAt
                    ? new Date(data.config.updatedAt).toLocaleString()
                    : 'unknown'}
                </p>
              </div>
            )}

            
            {data.config ? (
              <DashboardRenderer config={data.config} stats={data.stats} />
            ) : (
              <EmptyState
                title="No dashboard config found"
                description="Insert a DashboardConfig document in MongoDB to configure this dashboard"
              />
            )}

            
            <div className="mt-8">
              <IntegrationPanel slug={params.slug} productInstances={productInstances} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
