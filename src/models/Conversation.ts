import mongoose, { Schema, Document, Model } from 'mongoose'
import type { MessageRole } from '@/types'

export interface IMessage {
  _id: mongoose.Types.ObjectId
  role: MessageRole
  content: string
  createdAt: Date
}

export interface IConversation extends Document {
  projectId: mongoose.Types.ObjectId
  productInstanceId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  title: string
  messages: IMessage[]
  createdAt: Date
  updatedAt: Date
}

const MessageSchema = new Schema<IMessage>(
  {
    role: { type: String, enum: ['user', 'assistant', 'step'], required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
)

const ConversationSchema = new Schema<IConversation>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    productInstanceId: {
      type: Schema.Types.ObjectId,
      ref: 'ProductInstance',
      required: true,
    },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, default: 'New Conversation' },
    messages: { type: [MessageSchema], default: [] },
  },
  { timestamps: true }
)

ConversationSchema.index({ projectId: 1, userId: 1 })
ConversationSchema.index({ productInstanceId: 1 })

export const ConversationModel: Model<IConversation> =
  mongoose.models.Conversation ??
  mongoose.model<IConversation>('Conversation', ConversationSchema)
