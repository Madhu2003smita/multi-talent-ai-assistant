import mongoose, { Schema, Document, Model } from 'mongoose'
import type { ProductType, IntegrationType } from '@/types'

export interface IIntegration {
  type: IntegrationType
  enabled: boolean
  config?: Record<string, unknown>
}

export interface IProductInstance extends Document {
  projectId: mongoose.Types.ObjectId
  nameSpace: string
  productType: ProductType
  displayName: string
  integrations: IIntegration[]
  createdAt: Date
}

const IntegrationSchema = new Schema<IIntegration>(
  {
    type: { type: String, enum: ['shopify', 'crm'], required: true },
    enabled: { type: Boolean, default: false },
    config: { type: Schema.Types.Mixed },
  },
  { _id: false }
)

const ProductInstanceSchema = new Schema<IProductInstance>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    nameSpace: { type: String, required: true },
    productType: {
      type: String,
      enum: ['ai_sales_assistant', 'ai_support_assistant'],
      required: true,
    },
    displayName: { type: String, required: true },
    integrations: { type: [IntegrationSchema], default: [] },
  },
  { timestamps: true }
)

ProductInstanceSchema.index({ projectId: 1 })
ProductInstanceSchema.index({ projectId: 1, nameSpace: 1 }, { unique: true })

export const ProductInstanceModel: Model<IProductInstance> =
  mongoose.models.ProductInstance ??
  mongoose.model<IProductInstance>('ProductInstance', ProductInstanceSchema)
