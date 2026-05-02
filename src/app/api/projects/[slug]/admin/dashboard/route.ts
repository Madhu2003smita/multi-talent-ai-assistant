import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import {
  assertAuthenticated,
  assertProjectAccess,
  assertAdmin,
  AccessDeniedError,
} from '@/access/rules'
import { getDashboardConfig, getDashboardStats } from '@/services/dashboardService'
import { getProjectBySlug } from '@/services/projectService'

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = getSession()
    assertAuthenticated(session)

    const project = await getProjectBySlug(params.slug)
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    assertProjectAccess(session, project._id)
    assertAdmin(session) 

    const [config, stats] = await Promise.all([
      getDashboardConfig(project._id),
      getDashboardStats(project._id),
    ])

    return NextResponse.json({ data: { config, stats } })
  } catch (error) {
    if (error instanceof AccessDeniedError) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    console.error('[GET /admin/dashboard]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
