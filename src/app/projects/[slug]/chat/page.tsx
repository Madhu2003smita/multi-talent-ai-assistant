'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useConversations, useCreateConversation } from '@/hooks/useConversations'
import { useProductInstances } from '@/hooks/useProductInstances'
import { ConversationSidebar } from '@/components/chat/ConversationSidebar'
import { EmptyState } from '@/components/ui/EmptyState'
import { MessageSquare } from 'lucide-react'

export default function ChatPage({ params }: { params: { slug: string } }) {
  const { data: auth } = useAuth()
  const { data: conversations = [], isLoading: convLoading } = useConversations(params.slug)
  const { data: productInstances = [] } = useProductInstances(params.slug)
  const createConversation = useCreateConversation(params.slug)
  const router = useRouter()

  const handleNewChat = async (productInstanceId: string) => {
    const conv = await createConversation.mutateAsync({ productInstanceId })
    router.push(`/projects/${params.slug}/chat/${conv._id}`)
  }

  return (
    <div className="flex h-screen bg-white" data-testid="chat-page">
      <ConversationSidebar
        slug={params.slug}
        conversations={conversations}
        productInstances={productInstances}
        isLoading={convLoading}
        isAdmin={auth?.user.role === 'admin'}
        userName={auth?.user.name}
        onNewChat={handleNewChat}
        isCreating={createConversation.isPending}
      />

      <main className="flex flex-1 items-center justify-center bg-gray-50">
        <EmptyState
          title="Select or start a conversation"
          description="Choose a conversation from the sidebar or start a new chat"
          icon={<MessageSquare className="h-8 w-8" />}
          action={
            productInstances[0] ? (
              <button
                onClick={() => handleNewChat(productInstances[0]._id)}
                disabled={createConversation.isPending}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Start new chat
              </button>
            ) : undefined
          }
        />
      </main>
    </div>
  )
}
