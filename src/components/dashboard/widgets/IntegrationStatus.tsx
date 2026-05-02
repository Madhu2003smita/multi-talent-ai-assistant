import { CheckCircle, XCircle, ShoppingBag, Users } from 'lucide-react'
import type { DashboardWidget } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'

interface Props {
  widget: DashboardWidget
  stats: DashboardStats
}

const INTEGRATION_ICONS: Record<string, React.ReactNode> = {
  shopify: <ShoppingBag className="h-4 w-4" />,
  crm: <Users className="h-4 w-4" />,
}

export function IntegrationStatus({ widget, stats }: Props) {
  return (
    <div
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      data-testid="widget-integration-status"
    >
      <h3 className="mb-4 font-semibold text-gray-900">{widget.title}</h3>
      {stats.integrationStatus.length === 0 ? (
        <p className="text-sm text-gray-400">No product instances configured</p>
      ) : (
        <div className="space-y-4">
          {stats.integrationStatus.map((instance, i) => (
            <div key={i}>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                {instance.instanceName}
              </p>
              <div className="space-y-2">
                {instance.integrations.map((integration) => (
                  <div
                    key={integration.type}
                    className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      {INTEGRATION_ICONS[integration.type] ?? null}
                      <span className="capitalize">{integration.type}</span>
                    </div>
                    {integration.enabled ? (
                      <div className="flex items-center gap-1 text-xs text-green-600">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Active
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <XCircle className="h-3.5 w-3.5" />
                        Disabled
                      </div>
                    )}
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
