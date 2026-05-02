import { TrendingUp } from 'lucide-react'
import type { DashboardWidget } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'

interface Props {
  widget: DashboardWidget
  stats: DashboardStats
}

const STAT_MAP: Record<string, { label: string; getValue: (s: DashboardStats) => number; color: string }> = {
  total_conversations: {
    label: 'Total Conversations',
    getValue: (s) => s.totalConversations,
    color: 'bg-blue-500',
  },
  conversations_today: {
    label: 'Today',
    getValue: (s) => s.conversationsToday,
    color: 'bg-green-500',
  },
  conversations_week: {
    label: 'This Week',
    getValue: (s) => s.conversationsThisWeek,
    color: 'bg-purple-500',
  },
  total_users: {
    label: 'Users',
    getValue: (s) => s.totalUsers,
    color: 'bg-orange-500',
  },
  total_products: {
    label: 'Product Instances',
    getValue: (s) => s.totalProductInstances,
    color: 'bg-pink-500',
  },
}

export function StatCard({ widget, stats }: Props) {
  const statKey = (widget.config?.statKey as string) ?? 'total_conversations'
  const stat = STAT_MAP[statKey] ?? STAT_MAP.total_conversations

  return (
    <div
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      data-testid="widget-stat-card"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{widget.title || stat.label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{stat.getValue(stats)}</p>
        </div>
        <div className={`rounded-lg p-2 ${stat.color}`}>
          <TrendingUp className="h-5 w-5 text-white" />
        </div>
      </div>
    </div>
  )
}
