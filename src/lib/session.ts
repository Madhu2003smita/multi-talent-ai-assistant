import { cookies } from 'next/headers'
import type { SessionUser } from '@/types'

const SESSION_COOKIE = 'mt_session'


function encode(data: SessionUser): string {
  return Buffer.from(JSON.stringify(data)).toString('base64')
}

function decode(token: string): SessionUser | null {
  try {
    return JSON.parse(Buffer.from(token, 'base64').toString('utf-8')) as SessionUser
  } catch {
    return null
  }
}

export function getSession(): SessionUser | null {
  const cookieStore = cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return decode(token)
}

export function createSessionToken(user: SessionUser): string {
  return encode(user)
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE
