import { Bot, CheckCircle, XCircle } from 'lucide-react'
import type { DashboardWidget } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'

interface Props {
  widget: DashboardWidget
  stats: DashboardStats
}

export function ProductInstances({ widget, stats }: Props) {
  return (
    <div
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      data-testid="widget-product-instances"
    >
      <h3 className="mb-4 font-semibold text-gray-900">{widget.title}</h3>
      {stats.productInstances.length === 0 ? (
        <p className="text-sm text-gray-400">No product instances</p>
      ) : (
        <div className="space-y-3">
          {stats.productInstances.map((pi) => (
            <div
              key={pi._id}
              className="rounded-lg border border-gray-100 bg-gray-50 p-3"
            >
              <div className="flex items-center gap-2 mb-2">
                <Bot className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-900">{pi.displayName}</span>
                <span className="ml-auto rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                  {pi.productType.replace(/_/g, ' ')}
                </span>
              </div>
              <div className="flex gap-3">
                {pi.integrations.map((int) => (
                  <div key={int.type} className="flex items-center gap-1 text-xs">
                    {int.enabled ? (
                      <CheckCircle className="h-3 w-3 text-green-500" />
                    ) : (
                      <XCircle className="h-3 w-3 text-gray-300" />
                    )}
                    <span className={int.enabled ? 'text-green-700' : 'text-gray-400'}>
                      {int.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
