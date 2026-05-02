import { Activity } from 'lucide-react'
import type { DashboardWidget } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'

interface Props {
  widget: DashboardWidget
  stats: DashboardStats
}

export function RecentActivity({ widget, stats }: Props) {
  const items = stats.recentConversations.slice(0, 8)

  return (
    <div
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      data-testid="widget-recent-activity"
    >
      <h3 className="mb-4 font-semibold text-gray-900">{widget.title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400">No recent activity</p>
      ) : (
        <div className="space-y-2">
          {items.map((conv) => (
            <div key={conv._id} className="flex items-center gap-3 py-1">
              <div className="h-2 w-2 flex-shrink-0 rounded-full bg-blue-400" />
              <p className="flex-1 truncate text-sm text-gray-700">{conv.title}</p>
              <p className="flex-shrink-0 text-xs text-gray-400">
                {conv.updatedAt
                  ? new Date(conv.updatedAt).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                    })
                  : ''}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
