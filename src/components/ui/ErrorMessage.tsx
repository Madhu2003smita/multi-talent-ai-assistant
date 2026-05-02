import { AlertCircle } from 'lucide-react'

interface Props {
  message?: string
  retry?: () => void
}

export function ErrorMessage({ message = 'Something went wrong', retry }: Props) {
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-6 text-center"
      data-testid="error-message"
    >
      <AlertCircle className="h-8 w-8 text-red-500" />
      <p className="text-sm text-red-700">{message}</p>
      {retry && (
        <button
          onClick={retry}
          className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
        >
          Try again
        </button>
      )}
    </div>
  )
}
