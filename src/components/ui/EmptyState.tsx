import { MessageSquare } from 'lucide-react'

interface Props {
  title: string
  description?: string
  action?: React.ReactNode
  icon?: React.ReactNode
}

export function EmptyState({ title, description, action, icon }: Props) {
  return (
    <div
      className="flex flex-col items-center gap-4 py-12 text-center"
      data-testid="empty-state"
    >
      <div className="rounded-full bg-gray-100 p-4 text-gray-400">
        {icon ?? <MessageSquare className="h-8 w-8" />}
      </div>
      <div>
        <h3 className="font-medium text-gray-900">{title}</h3>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}
