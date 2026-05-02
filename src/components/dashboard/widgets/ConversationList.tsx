import { MessageSquare } from 'lucide-react'
import type { DashboardWidget } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'

interface Props {
  widget: DashboardWidget
  stats: DashboardStats
}

export function ConversationList({ widget, stats }: Props) {
  const limit = (widget.config?.limit as number) ?? 5
  const conversations = stats.recentConversations.slice(0, limit)

  return (
    <div
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      data-testid="widget-conversation-list"
    >
      <h3 className="mb-4 font-semibold text-gray-900">{widget.title}</h3>
      {conversations.length === 0 ? (
        <p className="text-sm text-gray-400">No conversations yet</p>
      ) : (
        <ul className="space-y-3">
          {conversations.map((conv) => (
            <li key={conv._id} className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
                <MessageSquare className="h-4 w-4 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">{conv.title}</p>
                <p className="text-xs text-gray-400">
                  {conv.updatedAt ? new Date(conv.updatedAt).toLocaleDateString() : ''}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
