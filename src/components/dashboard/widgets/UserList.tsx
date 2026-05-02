import { Shield, User } from 'lucide-react'
import type { DashboardWidget } from '@/types'
import type { DashboardStats } from '@/services/dashboardService'

interface Props {
  widget: DashboardWidget
  stats: DashboardStats
}

export function UserList({ widget, stats }: Props) {
  return (
    <div
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
      data-testid="widget-user-list"
    >
      <h3 className="mb-4 font-semibold text-gray-900">{widget.title}</h3>
      {stats.users.length === 0 ? (
        <p className="text-sm text-gray-400">No users found</p>
      ) : (
        <ul className="space-y-3">
          {stats.users.map((user) => (
            <li key={user._id} className="flex items-center gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-200">
                <User className="h-4 w-4 text-gray-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="truncate text-xs text-gray-400">{user.email}</p>
              </div>
              <span
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                  user.role === 'admin'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {user.role === 'admin' && <Shield className="h-3 w-3" />}
                {user.role}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
