'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useConversations, useConversation, useCreateConversation, useSendMessage } from '@/hooks/useConversations'
import { useProductInstances } from '@/hooks/useProductInstances'
import { ConversationSidebar } from '@/components/chat/ConversationSidebar'
import { MessageBubble, TypingIndicator } from '@/components/chat/MessageBubble'
import { ChatInput } from '@/components/chat/ChatInput'
import { LoadingPage } from '@/components/ui/LoadingSpinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { Bot } from 'lucide-react'

export default function ConversationPage({
  params,
}: {
  params: { slug: string; conversationId: string }
}) {
  const { data: auth } = useAuth()
  const { data: conversations = [], isLoading: convListLoading } = useConversations(params.slug)
  const { data: conversation, isLoading, error, refetch } = useConversation(params.slug, params.conversationId)
  const { data: productInstances = [] } = useProductInstances(params.slug)
  const createConversation = useCreateConversation(params.slug)
  const sendMessage = useSendMessage(params.slug, params.conversationId)
  const router = useRouter()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation?.messages])

  const handleNewChat = async (productInstanceId: string) => {
    const conv = await createConversation.mutateAsync({ productInstanceId })
    router.push(`/projects/${params.slug}/chat/${conv._id}`)
  }

  const handleSend = async (content: string) => {
    await sendMessage.mutateAsync(content)
  }

  return (
    <div className="flex h-screen bg-white" data-testid="conversation-page">
      <ConversationSidebar
        slug={params.slug}
        conversations={conversations}
        productInstances={productInstances}
        activeConversationId={params.conversationId}
        isLoading={convListLoading}
        isAdmin={auth?.user.role === 'admin'}
        userName={auth?.user.name}
        onNewChat={handleNewChat}
        isCreating={createConversation.isPending}
      />

      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-6 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
            <Bot className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-gray-900">
              {conversation?.title ?? 'Loading…'}
            </h1>
            {auth?.user && (
              <p className="text-xs text-gray-400">
                {auth.project.name} · {auth.user.name}
              </p>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4" data-testid="messages-container">
          {isLoading ? (
            <LoadingPage />
          ) : error ? (
            <ErrorMessage message={error.message} retry={refetch} />
          ) : (
            <>
              {conversation?.messages.length === 0 && (
                <div className="flex h-full items-center justify-center">
                  <p className="text-sm text-gray-400">Send a message to start the conversation</p>
                </div>
              )}
              <div className="space-y-4">
                {conversation?.messages.map((msg) => (
                  <MessageBubble key={msg._id} message={msg} />
                ))}
                {sendMessage.isPending && <TypingIndicator />}
              </div>
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <ChatInput
          onSend={handleSend}
          isLoading={sendMessage.isPending}
          disabled={isLoading || !!error}
        />

        {sendMessage.error && (
          <div className="border-t border-red-100 bg-red-50 px-6 py-2">
            <p className="text-xs text-red-600">{sendMessage.error.message}</p>
          </div>
        )}
      </main>
    </div>
  )
}
