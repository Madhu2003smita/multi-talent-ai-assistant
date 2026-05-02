

import type { DashboardConfig } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'
import { WidgetRenderer } from './WidgetRenderer'

interface Props {
  config: DashboardConfig
  stats: DashboardStats
}

export function DashboardRenderer({ config, stats }: Props) {
  const visibleSections = [...config.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order)

  return (
    <div data-testid="dashboard-renderer">
      {visibleSections.map((section) => {
        const visibleWidgets = [...section.widgets]
          .filter((w) => w.visible)
          .sort((a, b) => a.order - b.order)

        if (visibleWidgets.length === 0) return null

        return (
          <section key={section.id} className="mb-8" data-testid={`dashboard-section-${section.id}`}>
            <h2 className="mb-4 text-lg font-semibold text-gray-800">{section.title}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleWidgets.map((widget) => (
                <WidgetRenderer key={widget.id} widget={widget} stats={stats} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
