import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

export const PORTFOLIO_CACHE_TAG = 'portfolio-data'

export const revalidatePortfolioCollection: CollectionAfterChangeHook = ({
  doc,
  req: { payload, context },
  collection,
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating portfolio after ${collection.slug} change`)
    revalidatePath('/')
    if (collection.slug === 'projects' && doc?.slug) {
      revalidatePath(`/projects/${doc.slug}`)
    }
    revalidateTag(PORTFOLIO_CACHE_TAG, 'max')
  }
  return doc
}

export const revalidatePortfolioDelete: CollectionAfterDeleteHook = ({
  doc,
  req: { context },
  collection,
}) => {
  if (!context.disableRevalidate) {
    revalidatePath('/')
    if (collection.slug === 'projects' && doc?.slug) {
      revalidatePath(`/projects/${doc.slug}`)
    }
    revalidateTag(PORTFOLIO_CACHE_TAG, 'max')
  }
  return doc
}

export const revalidatePortfolioGlobal: GlobalAfterChangeHook = ({
  doc,
  req: { payload, context },
  global,
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating portfolio after global ${global.slug} update`)
    revalidatePath('/')
    revalidateTag(PORTFOLIO_CACHE_TAG, 'max')
  }
  return doc
}

