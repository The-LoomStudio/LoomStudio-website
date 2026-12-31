import { getImage } from 'astro:assets'
import type { ImageMetadata } from 'astro'

export type DisplayImage = {
  src: string
  srcSet: string
  width: number
  height: number
}

// Pre-encoded single-pass WebP assets (served directly to avoid double-lossy re-encoding).
const webpSources = import.meta.glob<ImageMetadata>([
  '/public/images/cards/display/*.webp',
  '/public/images/cards/cutouts/*.webp',
  '/public/images/cards_wide/*.webp',
  '/public/images/nom/banners/nom-banner-*.webp',
  '/public/images/nom/illustrations/nom-illustration-*.webp',
  '/public/images/nom/expressions/nom-expression-*.webp',
  '/public/images/nom/stickers/{fullbody,bust}/*.webp',
], { eager: true, import: 'default' })

// Brand PNG masters still encoded on-demand via Astro image service.
const brandSources = import.meta.glob<ImageMetadata>([
  '/public/brand/banner.png',
  '/public/brand/loom-logo.png',
  '/public/brand/the-world-icon.png',
], { eager: true, import: 'default' })

export async function siteImage(path: string, widths: number[], quality = 80): Promise<DisplayImage> {
  const webpPath = path.startsWith('/images/') && path.endsWith('.png')
    ? path.slice(0, -4) + '.webp'
    : path

  const direct = webpSources[`/public${webpPath}`]
  if (direct) {
    return {
      src: webpPath,
      srcSet: `${webpPath} ${direct.width}w`,
      width: direct.width,
      height: direct.height,
    }
  }

  const brandSource = brandSources[`/public${path}`]
  if (!brandSource) throw new Error(`Unknown site image: ${path}`)
  const image = await getImage({ src: brandSource, width: Math.max(...widths), widths, format: 'webp', quality })
  const largest = image.srcSet.values.at(-1)!
  return {
    src: largest.url,
    srcSet: image.srcSet.attribute,
    width: Number(largest.transform.width),
    height: Number(largest.transform.height),
  }
}
