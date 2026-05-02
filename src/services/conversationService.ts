
import { connectDB } from '@/lib/mongodb'
import { ConversationModel } from '@/models/Conversation'
import { ProductInstanceModel } from '@/models/ProductInstance'
import { generateAIResponse, type GeminiMessage } from '@/lib/gemini'
import type { Conversation, Message } from '@/types'

function serializeConversation(doc: any): Conversation {
  return {
    _id: doc._id.toString(),
    projectId: doc.projectId.toString(),
    productInstanceId: doc.productInstanceId.toString(),
    userId: doc.userId.toString(),
    title: doc.title,
    messages: (doc.messages ?? []).map((m: any) => ({
      _id: m._id.toString(),
      role: m.role,
      content: m.content,
      createdAt: m.createdAt?.toISOString(),
    })),
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  }
}

export async function getConversationsByProject(
  projectId: string,
  userId: string,
  isAdmin: boolean
): Promise<Conversation[]> {
  await connectDB()
  const query = isAdmin ? { projectId } : { projectId, userId }
  const docs = await ConversationModel.find(query)
    .sort({ updatedAt: -1 })
    .select('-messages') // exclude messages for list view
    .lean()
  return docs.map(serializeConversation)
}

export async function getConversationById(
  id: string,
  projectId: string
): Promise<Conversation | null> {
  await connectDB()
  const doc = await ConversationModel.findOne({ _id: id, projectId }).lean()
  if (!doc) return null
  return serializeConversation(doc)
}

export async function createConversation(
  projectId: string,
  productInstanceId: string,
  userId: string,
  title?: string
): Promise<Conversation> {
  await connectDB()
  const doc = await ConversationModel.create({
    projectId,
    productInstanceId,
    userId,
    title: title ?? 'New Conversation',
    messages: [],
  })
  return serializeConversation(doc.toObject())
}

export async function sendMessage(
  conversationId: string,
  projectId: string,
  userId: string,
  content: string
): Promise<{ conversation: Conversation; steps: string[] }> {
  await connectDB()

  const conversation = await ConversationModel.findOne({
    _id: conversationId,
    projectId,
  })

  if (!conversation) throw new Error('Conversation not found')

  // Add user message
  conversation.messages.push({ role: 'user', content, createdAt: new Date() } as any)

  // Get product instance to check integrations
  const productInstance = await ProductInstanceModel.findById(
    conversation.productInstanceId
  ).lean()

  const enabledIntegrations =
    productInstance?.integrations?.filter((i) => i.enabled).map((i) => i.type) ?? []

  // Build step messages (integration calls simulation)
  const steps: string[] = []

  if (enabledIntegrations.includes('shopify')) {
    steps.push('Querying Shopify store data...')
    conversation.messages.push({
      role: 'step',
      content: 'Querying Shopify store data...',
      createdAt: new Date(),
    } as any)
  }

  if (enabledIntegrations.includes('crm')) {
    steps.push('Fetching CRM customer records...')
    conversation.messages.push({
      role: 'step',
      content: 'Fetching CRM customer records...',
      createdAt: new Date(),
    } as any)
  }

  // Build system prompt based on integrations
  const systemPrompt = buildSystemPrompt(
    productInstance?.productType ?? 'ai_sales_assistant',
    enabledIntegrations
  )

  // Build message history for AI (only user/assistant messages)
  const geminiMessages: GeminiMessage[] = conversation.messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }))

  // Call AI service
  const aiResponse = await generateAIResponse(geminiMessages, systemPrompt)

  // Add assistant response
  conversation.messages.push({
    role: 'assistant',
    content: aiResponse.text,
    createdAt: new Date(),
  } as any)

  // Update title if this is the first real exchange
  const userMessages = conversation.messages.filter((m) => m.role === 'user')
  if (userMessages.length === 1) {
    conversation.title = content.slice(0, 60) + (content.length > 60 ? '...' : '')
  }

  await conversation.save()

  return {
    conversation: serializeConversation(conversation.toObject()),
    steps,
  }
}

function buildSystemPrompt(productType: string, integrations: string[]): string {
  const base =
    productType === 'ai_sales_assistant'
      ? 'You are an AI Sales Assistant helping sales teams with customer inquiries, product information, and sales insights.'
      : 'You are an AI Support Assistant helping customers resolve issues and answer questions.'

  const integrationContext = []
  if (integrations.includes('shopify')) {
    integrationContext.push(
      'You have access to Shopify store data including products, orders, and inventory.'
    )
  }
  if (integrations.includes('crm')) {
    integrationContext.push(
      'You have access to CRM data including customer profiles, interaction history, and deal pipeline.'
    )
  }

  return [base, ...integrationContext].join(' ')
}

export async function getConversationStats(projectId: string): Promise<{
  total: number
  today: number
  thisWeek: number
}> {
  await connectDB()
  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfWeek = new Date(startOfDay)
  startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay())

  const [total, today, thisWeek] = await Promise.all([
    ConversationModel.countDocuments({ projectId }),
    ConversationModel.countDocuments({ projectId, createdAt: { $gte: startOfDay } }),
    ConversationModel.countDocuments({ projectId, createdAt: { $gte: startOfWeek } }),
  ])

  return { total, today, thisWeek }
}
