

import mongoose from 'mongoose'
import { ProjectModel } from '../models/Project'
import { UserModel } from '../models/User'
import { ProductInstanceModel } from '../models/ProductInstance'
import { DashboardConfigModel } from '../models/DashboardConfig'
import { ConversationModel } from '../models/Conversation'

const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/multi-tenant-ai'

async function seed() {
  console.log('🌱 Connecting to MongoDB...')
  await mongoose.connect(MONGODB_URI)
  console.log('Connected')


  await Promise.all([
    ProjectModel.deleteMany({}),
    UserModel.deleteMany({}),
    ProductInstanceModel.deleteMany({}),
    DashboardConfigModel.deleteMany({}),
    ConversationModel.deleteMany({}),
  ])
  console.log('Cleared existing data')



  const acme = await ProjectModel.create({
    name: 'Acme Corp',
    slug: 'acme',
    description: 'E-commerce company using AI for sales',
  })

  const globex = await ProjectModel.create({
    name: 'Globex Inc',
    slug: 'globex',
    description: 'B2B company using AI for customer support',
  })

  console.log('Created projects: Acme Corp, Globex Inc')


  const [alice, bob, carol, dave] = await UserModel.insertMany([
    { name: 'Alice Admin', email: 'alice@acme.com', role: 'admin', projectId: acme._id },
    { name: 'Bob Member', email: 'bob@acme.com', role: 'member', projectId: acme._id },
    { name: 'Carol Admin', email: 'carol@globex.com', role: 'admin', projectId: globex._id },
    { name: 'Dave Member', email: 'dave@globex.com', role: 'member', projectId: globex._id },
  ])

  console.log('Created users: alice@acme.com, bob@acme.com, carol@globex.com, dave@globex.com')


  const acmeSalesBot = await ProductInstanceModel.create({
    projectId: acme._id,
    nameSpace: 'acme-sales',
    productType: 'ai_sales_assistant',
    displayName: 'Acme Sales Bot',
    integrations: [
      { type: 'shopify', enabled: true },
      { type: 'crm', enabled: true },
    ],
  })

  const globexSupportBot = await ProductInstanceModel.create({
    projectId: globex._id,
    nameSpace: 'globex-support',
    productType: 'ai_support_assistant',
    displayName: 'Globex Support Bot',
    integrations: [
      { type: 'shopify', enabled: false },
      { type: 'crm', enabled: true },
    ],
  })

  console.log('Created product instances')


  await ConversationModel.create({
    projectId: acme._id,
    productInstanceId: acmeSalesBot._id,
    userId: alice._id,
    title: 'Product pricing inquiry',
    messages: [
      { role: 'user', content: 'What are your pricing plans?', createdAt: new Date() },
      {
        role: 'step',
        content: 'Querying Shopify store data...',
        createdAt: new Date(),
      },
      {
        role: 'assistant',
        content:
          "Based on our Shopify store data, we offer three pricing tiers: Starter ($29/mo), Professional ($99/mo), and Enterprise (custom). Would you like more details on any specific plan?",
        createdAt: new Date(),
      },
    ],
  })

  await ConversationModel.create({
    projectId: acme._id,
    productInstanceId: acmeSalesBot._id,
    userId: bob._id,
    title: 'Customer order status',
    messages: [
      { role: 'user', content: 'Can you check order #1234?', createdAt: new Date() },
      {
        role: 'step',
        content: 'Querying Shopify store data...',
        createdAt: new Date(),
      },
      {
        role: 'step',
        content: 'Fetching CRM customer records...',
        createdAt: new Date(),
      },
      {
        role: 'assistant',
        content:
          "I've checked order #1234 in our Shopify system. The order was placed on April 28th and is currently in transit. Expected delivery is May 5th. The customer has been notified via email.",
        createdAt: new Date(),
      },
    ],
  })

  await ConversationModel.create({
    projectId: globex._id,
    productInstanceId: globexSupportBot._id,
    userId: carol._id,
    title: 'Technical support request',
    messages: [
      {
        role: 'user',
        content: 'Our API integration is returning 401 errors',
        createdAt: new Date(),
      },
      {
        role: 'step',
        content: 'Fetching CRM customer records...',
        createdAt: new Date(),
      },
      {
        role: 'assistant',
        content:
          "I've looked up your account in our CRM. The 401 errors are typically caused by expired API tokens. Your current token was last rotated 90 days ago. Please regenerate your API key in the dashboard under Settings > API Keys.",
        createdAt: new Date(),
      },
    ],
  })

  console.log('Created sample conversations')


  await DashboardConfigModel.create({
    projectId: acme._id,
    title: 'Acme Corp Dashboard',
    description: 'Overview of AI assistant performance and integrations',
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        order: 1,
        visible: true,
        widgets: [
          {
            id: 'stat-total',
            type: 'stat_card',
            title: 'Total Conversations',
            order: 1,
            visible: true,
            config: { statKey: 'total_conversations' },
          },
          {
            id: 'stat-today',
            type: 'stat_card',
            title: "Today's Conversations",
            order: 2,
            visible: true,
            config: { statKey: 'conversations_today' },
          },
          {
            id: 'stat-users',
            type: 'stat_card',
            title: 'Team Members',
            order: 3,
            visible: true,
            config: { statKey: 'total_users' },
          },
        ],
      },
      {
        id: 'activity',
        title: 'Activity',
        order: 2,
        visible: true,
        widgets: [
          {
            id: 'recent-convs',
            type: 'conversation_list',
            title: 'Recent Conversations',
            order: 1,
            visible: true,
            config: { limit: 5 },
          },
          {
            id: 'recent-activity',
            type: 'recent_activity',
            title: 'Activity Feed',
            order: 2,
            visible: true,
          },
          {
            id: 'integration-status',
            type: 'integration_status',
            title: 'Integration Status',
            order: 3,
            visible: true,
          },
        ],
      },
      {
        id: 'team',
        title: 'Team & Products',
        order: 3,
        visible: true,
        widgets: [
          {
            id: 'user-list',
            type: 'user_list',
            title: 'Team Members',
            order: 1,
            visible: true,
          },
          {
            id: 'product-instances',
            type: 'product_instances',
            title: 'Product Instances',
            order: 2,
            visible: true,
          },
        ],
      },
    ],
  })

  await DashboardConfigModel.create({
    projectId: globex._id,
    title: 'Globex Inc Dashboard',
    description: 'Support operations overview',
    sections: [
      {
        id: 'overview',
        title: 'Support Overview',
        order: 1,
        visible: true,
        widgets: [
          {
            id: 'stat-total',
            type: 'stat_card',
            title: 'Total Tickets',
            order: 1,
            visible: true,
            config: { statKey: 'total_conversations' },
          },
          {
            id: 'stat-week',
            type: 'stat_card',
            title: 'This Week',
            order: 2,
            visible: true,
            config: { statKey: 'conversations_week' },
          },
          {
            id: 'stat-products',
            type: 'stat_card',
            title: 'Active Bots',
            order: 3,
            visible: true,
            config: { statKey: 'total_products' },
          },
        ],
      },
      {
        id: 'details',
        title: 'Details',
        order: 2,
        visible: true,
        widgets: [
          {
            id: 'integration-status',
            type: 'integration_status',
            title: 'Integration Status',
            order: 1,
            visible: true,
          },
          {
            id: 'user-list',
            type: 'user_list',
            title: 'Support Team',
            order: 2,
            visible: true,
          },
          {
            id: 'recent-convs',
            type: 'conversation_list',
            title: 'Recent Tickets',
            order: 3,
            visible: true,
            config: { limit: 5 },
          },
        ],
      },
    ],
  })

  console.log('Created dashboard configs')

  console.log('\n Seed complete!')
  console.log('\nDemo users:')
  console.log('  alice@acme.com  — Admin, Acme Corp  → /projects/acme/chat')
  console.log('  bob@acme.com    — Member, Acme Corp → /projects/acme/chat')
  console.log('  carol@globex.com — Admin, Globex Inc → /projects/globex/chat')
  console.log('  dave@globex.com  — Member, Globex Inc → /projects/globex/chat')
  console.log('\nAdmin dashboards:')
  console.log('  /projects/acme/admin   (login as alice@acme.com)')
  console.log('  /projects/globex/admin (login as carol@globex.com)')

  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
