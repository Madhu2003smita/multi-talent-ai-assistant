import { z } from 'zod'


export const UserRoleSchema = z.enum(['admin', 'member'])
export type UserRole = z.infer<typeof UserRoleSchema>

export const IntegrationTypeSchema = z.enum(['shopify', 'crm'])
export type IntegrationType = z.infer<typeof IntegrationTypeSchema>

export const ProductTypeSchema = z.enum(['ai_sales_assistant', 'ai_support_assistant'])
export type ProductType = z.infer<typeof ProductTypeSchema>

export const WidgetTypeSchema = z.enum([
  'stat_card',
  'conversation_list',
  'integration_status',
  'recent_activity',
  'user_list',
  'product_instances',
])
export type WidgetType = z.infer<typeof WidgetTypeSchema>



export const UserSchema = z.object({
  _id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: UserRoleSchema,
  projectId: z.string(),
  createdAt: z.string().optional(),
})
export type User = z.infer<typeof UserSchema>



export const ProjectSchema = z.object({
  _id: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  createdAt: z.string().optional(),
})
export type Project = z.infer<typeof ProjectSchema>



export const IntegrationSchema = z.object({
  type: IntegrationTypeSchema,
  enabled: z.boolean(),
  config: z.record(z.unknown()).optional(),
})
export type Integration = z.infer<typeof IntegrationSchema>



export const ProductInstanceSchema = z.object({
  _id: z.string(),
  projectId: z.string(),
  nameSpace: z.string(),
  productType: ProductTypeSchema,
  displayName: z.string(),
  integrations: z.array(IntegrationSchema),
  createdAt: z.string().optional(),
})
export type ProductInstance = z.infer<typeof ProductInstanceSchema>



export const MessageRoleSchema = z.enum(['user', 'assistant', 'step'])
export type MessageRole = z.infer<typeof MessageRoleSchema>

export const MessageSchema = z.object({
  _id: z.string(),
  role: MessageRoleSchema,
  content: z.string(),
  createdAt: z.string().optional(),
})
export type Message = z.infer<typeof MessageSchema>



export const ConversationSchema = z.object({
  _id: z.string(),
  projectId: z.string(),
  productInstanceId: z.string(),
  userId: z.string(),
  title: z.string(),
  messages: z.array(MessageSchema),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
})
export type Conversation = z.infer<typeof ConversationSchema>


export const DashboardWidgetSchema = z.object({
  id: z.string(),
  type: WidgetTypeSchema,
  title: z.string(),
  order: z.number(),
  visible: z.boolean(),
  config: z.record(z.unknown()).optional(),
})
export type DashboardWidget = z.infer<typeof DashboardWidgetSchema>

export const DashboardSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  order: z.number(),
  visible: z.boolean(),
  widgets: z.array(DashboardWidgetSchema),
})
export type DashboardSection = z.infer<typeof DashboardSectionSchema>

export const DashboardConfigSchema = z.object({
  _id: z.string(),
  projectId: z.string(),
  title: z.string(),
  description: z.string().optional(),
  sections: z.array(DashboardSectionSchema),
  updatedAt: z.string().optional(),
})
export type DashboardConfig = z.infer<typeof DashboardConfigSchema>



export const SendMessageSchema = z.object({
  content: z.string().min(1).max(4000),
  conversationId: z.string().optional(),
})
export type SendMessageInput = z.infer<typeof SendMessageSchema>

export const CreateConversationSchema = z.object({
  productInstanceId: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
})
export type CreateConversationInput = z.infer<typeof CreateConversationSchema>

export const ToggleIntegrationSchema = z.object({
  integrationType: IntegrationTypeSchema,
  enabled: z.boolean(),
})
export type ToggleIntegrationInput = z.infer<typeof ToggleIntegrationSchema>



export interface SessionUser {
  userId: string
  projectId: string
  role: UserRole
  name: string
  email: string
}


export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}
