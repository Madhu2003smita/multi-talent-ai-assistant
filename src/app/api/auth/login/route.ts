import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { connectDB } from '@/lib/mongodb'
import { UserModel } from '@/models/User'
import { ProjectModel } from '@/models/Project'
import { createSessionToken, SESSION_COOKIE_NAME } from '@/lib/session'

const LoginSchema = z.object({
  email: z.string().email(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = LoginSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
    }

    await connectDB()

    const user = await UserModel.findOne({ email: parsed.data.email }).lean() as any
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const project = await ProjectModel.findById(user.projectId).lean() as any
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const sessionUser = {
      userId: user._id.toString(),
      projectId: user.projectId.toString(),
      role: user.role,
      name: user.name,
      email: user.email,
    }

    const token = createSessionToken(sessionUser)

    const response = NextResponse.json({
      data: {
        user: sessionUser,
        project: {
          _id: project._id.toString(),
          name: project.name,
          slug: project.slug,
        },
      },
    })

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, 
      path: '/',
    })

    return response
  } catch (error) {
    console.error('[Login]', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
