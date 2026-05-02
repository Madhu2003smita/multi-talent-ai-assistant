'use client'

import { MessageSquare, Plus, Bot, Settings, LogOut } from 'lucide-react'
import { clsx } from 'clsx'
import { useRouter } from 'next/navigation'
import type { Conversation, ProductInstance } from '@/types'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useLogout } from '@/hooks/useAuth'
import Link from 'next/link'

interface Props {
  slug: string
  conversations: Conversation[]
  productInstances: ProductInstance[]
  activeConversationId?: string
  isLoading: boolean
  isAdmin: boolean
  userName?: string
  onNewChat: (productInstanceId: string) => void
  isCreating: boolean
}

export function ConversationSidebar({
  slug,
  conversations,
  productInstances,
  activeConversationId,
  isLoading,
  isAdmin,
  userName,
  onNewChat,
  isCreating,
}: Props) {
  const defaultInstance = productInstances[0]
  const logout = useLogout()
  const router = useRouter()

  const handleLogout = async () => {
    await logout.mutateAsync()
    router.replace('/')
  }

  return (
    <aside
      className="flex h-full w-64 flex-col border-r border-gray-200 bg-gray-50"
      data-testid="conversation-sidebar"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 p-4">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-600" />
          <span className="font-semibold text-gray-900 text-sm">AI Assistant</span>
        </div>
        {isAdmin && (
          <Link
            href={`/projects/${slug}/admin`}
            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
            title="Admin Dashboard"
          >
            <Settings className="h-4 w-4" />
          </Link>
        )}
      </div>

    
      <div className="p-3">
        <button
          onClick={() => defaultInstance && onNewChat(defaultInstance._id)}
          disabled={isCreating || !defaultInstance}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          data-testid="new-chat-button"
        >
          {isCreating ? <LoadingSpinner size="sm" /> : <Plus className="h-4 w-4" />}
          New Chat
        </button>
      </div>

    
      {productInstances.length > 1 && (
        <div className="px-3 pb-2">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">
            Products
          </p>
          {productInstances.map((pi) => (
            <button
              key={pi._id}
              onClick={() => onNewChat(pi._id)}
              disabled={isCreating}
              className="mb-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-600 hover:bg-gray-200"
            >
              <Bot className="h-3 w-3 text-blue-500" />
              {pi.displayName}
            </button>
          ))}
        </div>
      )}

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        <p className="mb-2 px-2 text-xs font-medium uppercase tracking-wide text-gray-400">
          Conversations
        </p>

        {isLoading ? (
          <div className="flex justify-center py-4">
            <LoadingSpinner size="sm" />
          </div>
        ) : conversations.length === 0 ? (
          <p className="px-2 text-xs text-gray-400">No conversations yet</p>
        ) : (
          conversations.map((conv) => (
            <Link
              key={conv._id}
              href={`/projects/${slug}/chat/${conv._id}`}
              className={clsx(
                'mb-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition',
                activeConversationId === conv._id
                  ? 'bg-blue-100 text-blue-900'
                  : 'text-gray-700 hover:bg-gray-200'
              )}
              data-testid="conversation-item"
            >
              <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
              <span className="truncate">{conv.title}</span>
            </Link>
          ))
        )}
      </div>

      {/* User + Logout */}
      <div className="border-t border-gray-200 p-3">
        <div className="flex items-center justify-between rounded-lg bg-gray-100 px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-gray-700">{userName ?? 'User'}</p>
            <p className="text-xs text-gray-400">{isAdmin ? 'Admin' : 'Member'}</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={logout.isPending}
            className="ml-2 flex-shrink-0 rounded-md p-1.5 text-gray-400 hover:bg-gray-200 hover:text-red-500"
            title="Sign out"
            data-testid="logout-button"
          >
            {logout.isPending ? (
              <LoadingSpinner size="sm" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </aside>
  )
}
