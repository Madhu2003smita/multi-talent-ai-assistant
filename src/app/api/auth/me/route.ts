import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { getProjectById } from '@/services/projectService'

export async function GET() {
  const session = getSession()
  if (!session) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const project = await getProjectById(session.projectId)

  return NextResponse.json({
    data: {
      user: session,
      project,
    },
  })
}
