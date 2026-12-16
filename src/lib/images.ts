import { products as bundled } from '../data/products'

/**
 * Photo addresses arrive in two shapes: absolute URLs (anything the seller
 * uploads) and the seed's relative `/img/...` paths.
 *
 * The relative paths only resolve when the site is served from a folder that
 * still has public/img next to it. The single-file build has no folders at all:
 * it inlines the bundled photos as data URIs. So for a relative path we borrow
 * the bundled product's photo of the same index, which is already inlined in
 * that build and identical to the path in the normal one.
 */
export function resolveImage(src: string | undefined, productId?: string, index = 0): string {
  if (!src) {
    const fallback = productId ? bundled.find((product) => product.id === productId)?.images[index] : undefined
    return fallback ?? '/img/hero-1.jpg'
  }
  if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://')) return src
  const fallback = productId ? bundled.find((product) => product.id === productId)?.images[index] : undefined
  return fallback ?? src
}
