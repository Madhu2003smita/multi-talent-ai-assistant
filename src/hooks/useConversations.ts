'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Conversation } from '@/types'

export function useConversations(slug: string) {
  return useQuery<Conversation[], Error>({
    queryKey: ['conversations', slug],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${slug}/conversations`)
      if (!res.ok) throw new Error('Failed to fetch conversations')
      const json = await res.json()
      return json.data
    },
    enabled: !!slug,
  })
}

export function useConversation(slug: string, id: string | null) {
  return useQuery<Conversation, Error>({
    queryKey: ['conversation', slug, id],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${slug}/conversations/${id}`)
      if (!res.ok) throw new Error('Failed to fetch conversation')
      const json = await res.json()
      return json.data
    },
    enabled: !!slug && !!id,
  })
}

export function useCreateConversation(slug: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: { productInstanceId: string; title?: string }) => {
      const res = await fetch(`/api/projects/${slug}/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to create conversation')
      }
      const json = await res.json()
      return json.data as Conversation
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations', slug] })
    },
  })
}

export function useSendMessage(slug: string, conversationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(
        `/api/projects/${slug}/conversations/${conversationId}/messages`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        }
      )
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed to send message')
      }
      const json = await res.json()
      return json.data as { conversation: Conversation; steps: string[] }
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['conversation', slug, conversationId], data.conversation)
      queryClient.invalidateQueries({ queryKey: ['conversations', slug] })
    },
  })
}
