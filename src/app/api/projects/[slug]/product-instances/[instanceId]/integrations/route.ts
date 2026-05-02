import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import {
  assertAuthenticated,
  assertProjectAccess,
  assertAdmin,
  AccessDeniedError,
} from '@/access/rules'
import { toggleIntegration } from '@/services/productInstanceService'
import { getProjectBySlug } from '@/services/projectService'
import { ToggleIntegrationSchema } from '@/types'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string; instanceId: string } }
) {
  try {
    const session = getSession()
    assertAuthenticated(session)

    const project = await getProjectBySlug(params.slug)
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    assertProjectAccess(session, project._id)
    assertAdmin(session) 

    const body = await req.json()
    const parsed = ToggleIntegrationSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const updated = await toggleIntegration(
      params.instanceId,
      project._id,
      parsed.data.integrationType,
      parsed.data.enabled
    )

    if (!updated) {
      return NextResponse.json({ error: 'Product instance not found' }, { status: 404 })
    }

    return NextResponse.json({ data: updated })
  } catch (error) {
    if (error instanceof AccessDeniedError) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    console.error('[PATCH /integrations]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
