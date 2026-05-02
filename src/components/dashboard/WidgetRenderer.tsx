

import type { DashboardWidget, WidgetType } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'
import { StatCard } from './widgets/StatCard'
import { ConversationList } from './widgets/ConversationList'
import { IntegrationStatus } from './widgets/IntegrationStatus'
import { RecentActivity } from './widgets/RecentActivity'
import { UserList } from './widgets/UserList'
import { ProductInstances } from './widgets/ProductInstances'

interface Props {
  widget: DashboardWidget
  stats: DashboardStats
}

const WIDGET_COMPONENTS: Record<WidgetType, React.ComponentType<Props>> = {
  stat_card: StatCard,
  conversation_list: ConversationList,
  integration_status: IntegrationStatus,
  recent_activity: RecentActivity,
  user_list: UserList,
  product_instances: ProductInstances,
}

export function WidgetRenderer({ widget, stats }: Props) {
  if (!widget.visible) return null

  const Component = WIDGET_COMPONENTS[widget.type]
  if (!Component) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-5 text-center text-sm text-gray-400">
        Unknown widget type: {widget.type}
      </div>
    )
  }

  return <Component widget={widget} stats={stats} />
}
