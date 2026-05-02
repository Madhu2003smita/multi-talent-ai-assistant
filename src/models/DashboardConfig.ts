import mongoose, { Schema, Document, Model } from 'mongoose'
import type { WidgetType } from '@/types'

export interface IDashboardWidget {
  id: string
  type: WidgetType
  title: string
  order: number
  visible: boolean
  config?: Record<string, unknown>
}

export interface IDashboardSection {
  id: string
  title: string
  order: number
  visible: boolean
  widgets: IDashboardWidget[]
}

export interface IDashboardConfig extends Document {
  projectId: mongoose.Types.ObjectId
  title: string
  description?: string
  sections: IDashboardSection[]
  updatedAt: Date
}

const DashboardWidgetSchema = new Schema<IDashboardWidget>(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'stat_card',
        'conversation_list',
        'integration_status',
        'recent_activity',
        'user_list',
        'product_instances',
      ],
      required: true,
    },
    title: { type: String, required: true },
    order: { type: Number, required: true },
    visible: { type: Boolean, default: true },
    config: { type: Schema.Types.Mixed },
  },
  { _id: false }
)

const DashboardSectionSchema = new Schema<IDashboardSection>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    order: { type: Number, required: true },
    visible: { type: Boolean, default: true },
    widgets: { type: [DashboardWidgetSchema], default: [] },
  },
  { _id: false }
)

const DashboardConfigSchema = new Schema<IDashboardConfig>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String },
    sections: { type: [DashboardSectionSchema], default: [] },
  },
  { timestamps: true }
)

DashboardConfigSchema.index({ projectId: 1 }, { unique: true })

export const DashboardConfigModel: Model<IDashboardConfig> =
  mongoose.models.DashboardConfig ??
  mongoose.model<IDashboardConfig>('DashboardConfig', DashboardConfigSchema)
