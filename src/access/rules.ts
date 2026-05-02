

import type { SessionUser, UserRole } from '@/types'


export function isAdmin(user: SessionUser): boolean {
  return user.role === 'admin'
}

export function isMember(user: SessionUser): boolean {
  return user.role === 'member' || user.role === 'admin'
}




export function canAccessProject(user: SessionUser, projectId: string): boolean {
  return user.projectId === projectId
}


export function canAccessAdminDashboard(user: SessionUser): boolean {
  return isAdmin(user)
}


export function canToggleIntegration(user: SessionUser): boolean {
  return isAdmin(user)
}


export function canManageConversations(user: SessionUser, projectId: string): boolean {
  return canAccessProject(user, projectId)
}


export function canReadConversation(
  user: SessionUser,
  conversationOwnerId: string,
  projectId: string
): boolean {
  if (!canAccessProject(user, projectId)) return false
  if (isAdmin(user)) return true
  return user.userId === conversationOwnerId
}


export function canUpdateDashboardConfig(user: SessionUser): boolean {
  return isAdmin(user)
}



export class AccessDeniedError extends Error {
  constructor(message = 'Access denied') {
    super(message)
    this.name = 'AccessDeniedError'
  }
}

export function assertAdmin(user: SessionUser): void {
  if (!isAdmin(user)) throw new AccessDeniedError('Admin access required')
}

export function assertProjectAccess(user: SessionUser, projectId: string): void {
  if (!canAccessProject(user, projectId)) {
    throw new AccessDeniedError('You do not have access to this project')
  }
}

export function assertAuthenticated(user: SessionUser | null): asserts user is SessionUser {
  if (!user) throw new AccessDeniedError('Authentication required')
}
