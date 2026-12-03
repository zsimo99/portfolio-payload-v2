import type { Metadata } from 'next'
import type { Media } from '@/payload-types'

export const SHARE_IMAGE_WIDTH = 1200
export const SHARE_IMAGE_HEIGHT = 630

type MaybeMedia = Media | string | null | undefined

/** Picks the first entry that is a populated image document */
export function firstImage(...candidates: MaybeMedia[]): Media | null {
  for (const c of candidates) {
    if (c && typeof c === 'object' && c.url && c.mimeType?.startsWith('image/')) return c
  }
  return null
}

/**
 * Open Graph image entry for a media document. It points at the /og route, which serves a
 * 1200×630 JPEG (WebP previews are unreliable in WhatsApp and LinkedIn). The media's updatedAt is
 * part of the path, so replacing or re-cropping the image gives a new URL: share previews and the
 * CDN never keep an outdated picture.
 */
export function shareImageFor(
  media: MaybeMedia,
  alt: string,
): NonNullable<Metadata['openGraph']>['images'] | undefined {
  const image = firstImage(media)
  if (!image) return undefined
  const version = image.updatedAt ? Date.parse(image.updatedAt) || 0 : 0
  return [
    {
      url: `/og/${image.id}/${version}.jpg`,
      width: SHARE_IMAGE_WIDTH,
      height: SHARE_IMAGE_HEIGHT,
      type: 'image/jpeg',
      alt: image.alt || alt,
    },
  ]
}
