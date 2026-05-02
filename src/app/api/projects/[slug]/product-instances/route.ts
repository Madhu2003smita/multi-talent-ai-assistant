import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { assertAuthenticated, assertProjectAccess, AccessDeniedError } from '@/access/rules'
import { getProductInstancesByProject } from '@/services/productInstanceService'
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

    const instances = await getProductInstancesByProject(project._id)
    return NextResponse.json({ data: instances })
  } catch (error) {
    if (error instanceof AccessDeniedError) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    console.error('[GET /product-instances]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
