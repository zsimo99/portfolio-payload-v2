import configPromise from '@payload-config'
import { getPayload } from 'payload'
import sharp from 'sharp'

import { SHARE_IMAGE_HEIGHT, SHARE_IMAGE_WIDTH } from '@/lib/portfolio/shareImage'

/**
 * Share preview image: the media file cropped to 1200×630 around its focal point, as a JPEG.
 * The URL holds the media's updatedAt (see shareImageFor), so every response can be cached for good.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const payload = await getPayload({ config: configPromise })
  const media = await payload
    .findByID({ collection: 'media', id, depth: 0, disableErrors: true })
    .catch(() => null)

  if (!media?.url || !media.mimeType?.startsWith('image/')) {
    return new Response('Not found', { status: 404 })
  }

  // Fetched over HTTP so it works for local disk and S3 storage alike (both are served by Payload)
  const source = await fetch(new URL(media.url, request.url))
  if (!source.ok) {
    return new Response('Image unavailable', { status: 502 })
  }
  const input = Buffer.from(await source.arrayBuffer())

  const image = sharp(input).rotate()
  const { width = 0, height = 0 } = await image.metadata()
  if (!width || !height) {
    return new Response('Unreadable image', { status: 422 })
  }

  // Largest 1200:630 box that fits, centred on the focal point set in the admin (default: centre)
  const ratio = SHARE_IMAGE_WIDTH / SHARE_IMAGE_HEIGHT
  const cropWidth = Math.min(width, Math.round(height * ratio))
  const cropHeight = Math.min(height, Math.round(cropWidth / ratio))
  const focalX = ((media.focalX ?? 50) / 100) * width
  const focalY = ((media.focalY ?? 50) / 100) * height
  const left = Math.round(Math.min(Math.max(focalX - cropWidth / 2, 0), width - cropWidth))
  const top = Math.round(Math.min(Math.max(focalY - cropHeight / 2, 0), height - cropHeight))

  const jpeg = await image
    .extract({ left, top, width: cropWidth, height: cropHeight })
    .resize(SHARE_IMAGE_WIDTH, SHARE_IMAGE_HEIGHT, { fit: 'fill' })
    .flatten({ background: '#030303' })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer()

  return new Response(new Uint8Array(jpeg), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    },
  })
}
