import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSession } from '@/lib/session'
import {
  assertAuthenticated,
  assertProjectAccess,
  AccessDeniedError,
} from '@/access/rules'
import {
  getConversationsByProject,
  createConversation,
} from '@/services/conversationService'
import { getProjectBySlug } from '@/services/projectService'
import { CreateConversationSchema } from '@/types'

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

    const conversations = await getConversationsByProject(
      project._id,
      session.userId,
      session.role === 'admin'
    )

    return NextResponse.json({ data: conversations })
  } catch (error) {
    if (error instanceof AccessDeniedError) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    console.error('[GET /conversations]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const session = getSession()
    assertAuthenticated(session)

    const project = await getProjectBySlug(params.slug)
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })

    assertProjectAccess(session, project._id)

    const body = await req.json()
    const parsed = CreateConversationSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const conversation = await createConversation(
      project._id,
      parsed.data.productInstanceId,
      session.userId,
      parsed.data.title
    )

    return NextResponse.json({ data: conversation }, { status: 201 })
  } catch (error) {
    if (error instanceof AccessDeniedError) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    console.error('[POST /conversations]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
