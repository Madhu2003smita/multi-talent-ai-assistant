'use client'

import { ShoppingBag, Users, Loader2 } from 'lucide-react'
import type { ProductInstance, IntegrationType } from '@/types'
import { useToggleIntegration } from '@/hooks/useProductInstances'

interface Props {
  slug: string
  productInstances: ProductInstance[]
}

const INTEGRATION_INFO: Record<IntegrationType, { label: string; description: string; icon: React.ReactNode }> = {
  shopify: {
    label: 'Shopify',
    description: 'Access product catalog, orders, and inventory data',
    icon: <ShoppingBag className="h-5 w-5" />,
  },
  crm: {
    label: 'CRM',
    description: 'Access customer profiles, deals, and interaction history',
    icon: <Users className="h-5 w-5" />,
  },
}

export function IntegrationPanel({ slug, productInstances }: Props) {
  const toggle = useToggleIntegration(slug)

  const handleToggle = (instanceId: string, type: IntegrationType, currentEnabled: boolean) => {
    toggle.mutate({ instanceId, integrationType: type, enabled: !currentEnabled })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm" data-testid="integration-panel">
      <h3 className="mb-1 text-lg font-semibold text-gray-900">Integration Settings</h3>
      <p className="mb-6 text-sm text-gray-500">
        Toggle integrations per product instance. Changes affect AI responses immediately.
      </p>

      {productInstances.map((instance) => (
        <div key={instance._id} className="mb-6 last:mb-0">
          <h4 className="mb-3 text-sm font-medium text-gray-700">{instance.displayName}</h4>
          <div className="space-y-3">
            {(['shopify', 'crm'] as IntegrationType[]).map((type) => {
              const info = INTEGRATION_INFO[type]
              const integration = instance.integrations.find((i) => i.type === type)
              const enabled = integration?.enabled ?? false
              const isToggling =
                toggle.isPending &&
                toggle.variables?.instanceId === instance._id &&
                toggle.variables?.integrationType === type

              return (
                <div
                  key={type}
                  className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 p-4"
                  data-testid={`integration-toggle-${type}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-lg p-2 ${
                        enabled ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      {info.icon}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{info.label}</p>
                      <p className="text-xs text-gray-500">{info.description}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggle(instance._id, type, enabled)}
                    disabled={isToggling}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      enabled ? 'bg-blue-600' : 'bg-gray-200'
                    } disabled:opacity-50`}
                    role="switch"
                    aria-checked={enabled}
                    aria-label={`Toggle ${info.label}`}
                  >
                    {isToggling ? (
                      <Loader2 className="absolute inset-0 m-auto h-4 w-4 animate-spin text-white" />
                    ) : (
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {toggle.error && (
        <p className="mt-3 text-sm text-red-600">{toggle.error.message}</p>
      )}
    </div>
  )
}
