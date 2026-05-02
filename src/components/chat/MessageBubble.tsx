import { clsx } from 'clsx'
import { Bot, User, Zap } from 'lucide-react'
import type { Message } from '@/types'

interface Props {
  message: Message
}

export function MessageBubble({ message }: Props) {
  if (message.role === 'step') {
    return (
      <div className="flex items-center gap-2 py-1 text-xs text-gray-400" data-testid="step-message">
        <Zap className="h-3 w-3 animate-pulse text-yellow-500" />
        <span className="italic">{message.content}</span>
      </div>
    )
  }

  const isUser = message.role === 'user'

  return (
    <div
      className={clsx('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
      data-testid={isUser ? 'user-message' : 'assistant-message'}
    >
      
      <div
        className={clsx(
          'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-blue-600' : 'bg-gray-200'
        )}
      >
        {isUser ? (
          <User className="h-4 w-4 text-white" />
        ) : (
          <Bot className="h-4 w-4 text-gray-600" />
        )}
      </div>

      
      <div
        className={clsx(
          'max-w-[75%] rounded-2xl px-4 py-2.5 text-sm',
          isUser
            ? 'rounded-tr-sm bg-blue-600 text-white'
            : 'rounded-tl-sm bg-gray-100 text-gray-900'
        )}
      >
        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        {message.createdAt && (
          <p
            className={clsx(
              'mt-1 text-xs',
              isUser ? 'text-blue-200' : 'text-gray-400'
            )}
          >
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>
    </div>
  )
}

export function TypingIndicator() {
  return (
    <div className="flex gap-3" data-testid="typing-indicator">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-200">
        <Bot className="h-4 w-4 text-gray-600" />
      </div>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-gray-100 px-4 py-3">
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" />
      </div>
    </div>
  )
}
