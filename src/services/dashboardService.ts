

import { connectDB } from '@/lib/mongodb'
import { DashboardConfigModel } from '@/models/DashboardConfig'
import { ConversationModel } from '@/models/Conversation'
import { UserModel } from '@/models/User'
import { ProductInstanceModel } from '@/models/ProductInstance'
import type { DashboardConfig } from '@/types'

function serialize(doc: any): DashboardConfig {
  return {
    _id: doc._id.toString(),
    projectId: doc.projectId.toString(),
    title: doc.title,
    description: doc.description,
    sections: doc.sections ?? [],
    updatedAt: doc.updatedAt?.toISOString(),
  }
}

export async function getDashboardConfig(projectId: string): Promise<DashboardConfig | null> {
  await connectDB()
  const doc = await DashboardConfigModel.findOne({ projectId }).lean()
  if (!doc) return null
  return serialize(doc)
}

export interface DashboardStats {
  totalConversations: number
  totalUsers: number
  totalProductInstances: number
  conversationsToday: number
  conversationsThisWeek: number
  recentConversations: Array<{
    _id: string
    title: string
    userId: string
    updatedAt: string
  }>
  integrationStatus: Array<{
    instanceName: string
    integrations: Array<{ type: string; enabled: boolean }>
  }>
  users: Array<{ _id: string; name: string; email: string; role: string }>
  productInstances: Array<{
    _id: string
    displayName: string
    productType: string
    nameSpace: string
    integrations: Array<{ type: string; enabled: boolean }>
  }>
}

export async function getDashboardStats(projectId: string): Promise<DashboardStats> {
  await connectDB()

  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfWeek = new Date(startOfDay)
  startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay())

  const [
    totalConversations,
    conversationsToday,
    conversationsThisWeek,
    totalUsers,
    recentConversationDocs,
    userDocs,
    productInstanceDocs,
  ] = await Promise.all([
    ConversationModel.countDocuments({ projectId }),
    ConversationModel.countDocuments({ projectId, createdAt: { $gte: startOfDay } }),
    ConversationModel.countDocuments({ projectId, createdAt: { $gte: startOfWeek } }),
    UserModel.countDocuments({ projectId }),
    ConversationModel.find({ projectId })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('title userId updatedAt')
      .lean(),
    UserModel.find({ projectId }).lean(),
    ProductInstanceModel.find({ projectId }).lean(),
  ])

  return {
    totalConversations,
    totalUsers,
    totalProductInstances: productInstanceDocs.length,
    conversationsToday,
    conversationsThisWeek,
    recentConversations: recentConversationDocs.map((c: any) => ({
      _id: c._id.toString(),
      title: c.title,
      userId: c.userId.toString(),
      updatedAt: c.updatedAt?.toISOString() ?? '',
    })),
    integrationStatus: productInstanceDocs.map((pi: any) => ({
      instanceName: pi.displayName,
      integrations: pi.integrations ?? [],
    })),
    users: userDocs.map((u: any) => ({
      _id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
    })),
    productInstances: productInstanceDocs.map((pi: any) => ({
      _id: pi._id.toString(),
      displayName: pi.displayName,
      productType: pi.productType,
      nameSpace: pi.nameSpace,
      integrations: pi.integrations ?? [],
    })),
  }
}
