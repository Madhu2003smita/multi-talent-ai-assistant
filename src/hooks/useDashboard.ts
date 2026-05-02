'use client'

import { useQuery } from '@tanstack/react-query'
import type { DashboardConfig } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'

interface DashboardData {
  config: DashboardConfig | null
  stats: DashboardStats
}

export function useDashboard(slug: string) {
  return useQuery<DashboardData, Error>({
    queryKey: ['dashboard', slug],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${slug}/admin/dashboard`)
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to fetch dashboard')
      }
      const json = await res.json()
      return json.data
    },
    enabled: !!slug,
    refetchInterval: 30000, 
  })
}
