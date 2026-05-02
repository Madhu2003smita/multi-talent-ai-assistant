import {
  isAdmin,
  isMember,
  canAccessProject,
  canAccessAdminDashboard,
  canToggleIntegration,
  canReadConversation,
  assertAdmin,
  assertProjectAccess,
  assertAuthenticated,
  AccessDeniedError,
} from '../rules'
import type { SessionUser } from '@/types'

const adminUser: SessionUser = {
  userId: 'user-1',
  projectId: 'project-1',
  role: 'admin',
  name: 'Alice',
  email: 'alice@test.com',
}

const memberUser: SessionUser = {
  userId: 'user-2',
  projectId: 'project-1',
  role: 'member',
  name: 'Bob',
  email: 'bob@test.com',
}

const otherProjectUser: SessionUser = {
  userId: 'user-3',
  projectId: 'project-2',
  role: 'admin',
  name: 'Carol',
  email: 'carol@test.com',
}

describe('isAdmin', () => {
  it('returns true for admin role', () => {
    expect(isAdmin(adminUser)).toBe(true)
  })
  it('returns false for member role', () => {
    expect(isAdmin(memberUser)).toBe(false)
  })
})

describe('isMember', () => {
  it('returns true for member role', () => {
    expect(isMember(memberUser)).toBe(true)
  })
  it('returns true for admin role (admin is also a member)', () => {
    expect(isMember(adminUser)).toBe(true)
  })
})

describe('canAccessProject', () => {
  it('allows user to access their own project', () => {
    expect(canAccessProject(adminUser, 'project-1')).toBe(true)
  })
  it('denies user access to another project', () => {
    expect(canAccessProject(adminUser, 'project-2')).toBe(false)
  })
  it('denies cross-tenant access', () => {
    expect(canAccessProject(otherProjectUser, 'project-1')).toBe(false)
  })
})

describe('canAccessAdminDashboard', () => {
  it('allows admin to access dashboard', () => {
    expect(canAccessAdminDashboard(adminUser)).toBe(true)
  })
  it('denies member access to dashboard', () => {
    expect(canAccessAdminDashboard(memberUser)).toBe(false)
  })
})

describe('canToggleIntegration', () => {
  it('allows admin to toggle integrations', () => {
    expect(canToggleIntegration(adminUser)).toBe(true)
  })
  it('denies member from toggling integrations', () => {
    expect(canToggleIntegration(memberUser)).toBe(false)
  })
})

describe('canReadConversation', () => {
  it('allows admin to read any conversation in their project', () => {
    expect(canReadConversation(adminUser, 'user-99', 'project-1')).toBe(true)
  })
  it('allows member to read their own conversation', () => {
    expect(canReadConversation(memberUser, 'user-2', 'project-1')).toBe(true)
  })
  it('denies member from reading another user conversation', () => {
    expect(canReadConversation(memberUser, 'user-99', 'project-1')).toBe(false)
  })
  it('denies cross-project access', () => {
    expect(canReadConversation(adminUser, 'user-1', 'project-2')).toBe(false)
  })
})

describe('assertAdmin', () => {
  it('does not throw for admin', () => {
    expect(() => assertAdmin(adminUser)).not.toThrow()
  })
  it('throws AccessDeniedError for member', () => {
    expect(() => assertAdmin(memberUser)).toThrow(AccessDeniedError)
  })
})

describe('assertProjectAccess', () => {
  it('does not throw for correct project', () => {
    expect(() => assertProjectAccess(adminUser, 'project-1')).not.toThrow()
  })
  it('throws AccessDeniedError for wrong project', () => {
    expect(() => assertProjectAccess(adminUser, 'project-2')).toThrow(AccessDeniedError)
  })
})

describe('assertAuthenticated', () => {
  it('does not throw for authenticated user', () => {
    expect(() => assertAuthenticated(adminUser)).not.toThrow()
  })
  it('throws AccessDeniedError for null', () => {
    expect(() => assertAuthenticated(null)).toThrow(AccessDeniedError)
  })
})
