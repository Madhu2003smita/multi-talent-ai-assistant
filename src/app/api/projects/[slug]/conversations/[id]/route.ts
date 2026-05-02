import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import {
  assertAuthenticated,
  assertProjectAccess,
  canReadConversation,
  AccessDeniedError,
} from '@/access/rules'
import { getConversationById } from '@/services/conversationService'
import { getProjectBySlug } from '@/services/projectService'

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string; id: string } }
) {
  try {
    const session = getSession()
    assertAuthenticated(session)

    const project = await getProjectBySlug(params.slug)
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    assertProjectAccess(session, project._id)

    const conversation = await getConversationById(params.id, project._id)
    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    if (!canReadConversation(session, conversation.userId, project._id)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    return NextResponse.json({ data: conversation })
  } catch (error) {
    if (error instanceof AccessDeniedError) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    console.error('[GET /conversations/:id]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
