'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { ProductInstance, IntegrationType } from '@/types'

export function useProductInstances(slug: string) {
  return useQuery<ProductInstance[], Error>({
    queryKey: ['product-instances', slug],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${slug}/product-instances`)
      if (!res.ok) throw new Error('Failed to fetch product instances')
      const json = await res.json()
      return json.data
    },
    enabled: !!slug,
  })
}

export function useToggleIntegration(slug: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      instanceId,
      integrationType,
      enabled,
    }: {
      instanceId: string
      integrationType: IntegrationType
      enabled: boolean
    }) => {
      const res = await fetch(
        `/api/projects/${slug}/product-instances/${instanceId}/integrations`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ integrationType, enabled }),
        }
      )
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to toggle integration')
      }
      const json = await res.json()
      return json.data as ProductInstance
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-instances', slug] })
      queryClient.invalidateQueries({ queryKey: ['dashboard', slug] })
    },
  })
}
