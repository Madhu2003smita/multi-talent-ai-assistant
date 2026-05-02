

import { connectDB } from '@/lib/mongodb'
import { ProjectModel } from '@/models/Project'
import { UserModel } from '@/models/User'
import type { Project, User } from '@/types'

function serializeProject(doc: any): Project {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    createdAt: doc.createdAt?.toISOString(),
  }
}

function serializeUser(doc: any): User {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    projectId: doc.projectId.toString(),
    createdAt: doc.createdAt?.toISOString(),
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  await connectDB()
  const doc = await ProjectModel.findOne({ slug }).lean()
  if (!doc) return null
  return serializeProject(doc)
}

export async function getProjectById(id: string): Promise<Project | null> {
  await connectDB()
  const doc = await ProjectModel.findById(id).lean()
  if (!doc) return null
  return serializeProject(doc)
}

export async function getUsersForProject(projectId: string): Promise<User[]> {
  await connectDB()
  const docs = await UserModel.find({ projectId }).lean()
  return docs.map(serializeUser)
}

export async function getUserByEmail(email: string): Promise<User | null> {
  await connectDB()
  const doc = await UserModel.findOne({ email }).lean()
  if (!doc) return null
  return serializeUser(doc)
}
