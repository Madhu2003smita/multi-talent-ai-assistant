

import { connectDB } from '@/lib/mongodb'
import { ProductInstanceModel } from '@/models/ProductInstance'
import type { ProductInstance, IntegrationType } from '@/types'

function serialize(doc: any): ProductInstance {
  return {
    _id: doc._id.toString(),
    projectId: doc.projectId.toString(),
    nameSpace: doc.nameSpace,
    productType: doc.productType,
    displayName: doc.displayName,
    integrations: doc.integrations ?? [],
    createdAt: doc.createdAt?.toISOString(),
  }
}

export async function getProductInstancesByProject(
  projectId: string
): Promise<ProductInstance[]> {
  await connectDB()
  const docs = await ProductInstanceModel.find({ projectId }).lean()
  return docs.map(serialize)
}

export async function getProductInstanceById(
  id: string,
  projectId: string
): Promise<ProductInstance | null> {
  await connectDB()
  const doc = await ProductInstanceModel.findOne({ _id: id, projectId }).lean()
  if (!doc) return null
  return serialize(doc)
}

export async function toggleIntegration(
  productInstanceId: string,
  projectId: string,
  integrationType: IntegrationType,
  enabled: boolean
): Promise<ProductInstance | null> {
  await connectDB()

  const doc = await ProductInstanceModel.findOne({
    _id: productInstanceId,
    projectId,
  })

  if (!doc) return null

  const integration = doc.integrations.find((i) => i.type === integrationType)
  if (integration) {
    integration.enabled = enabled
  } else {
    doc.integrations.push({ type: integrationType, enabled })
  }

  await doc.save()
  return serialize(doc.toObject())
}
