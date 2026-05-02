import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IProject extends Document {
  name: string
  slug: string
  description?: string
  createdAt: Date
}

const ProjectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String },
  },
  { timestamps: true }
)

export const ProjectModel: Model<IProject> =
  mongoose.models.Project ?? mongoose.model<IProject>('Project', ProjectSchema)
