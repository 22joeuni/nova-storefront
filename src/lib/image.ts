/**
 * Shrinks a photo before upload: the seller may hand over a 6 MB phone
 * picture, and the free storage tier plus a phone on mobile data both prefer
 * something closer to 250 kB. Falls back to the original file if anything in
 * the canvas path is unavailable.
 */
const MAX_EDGE = 1600
const QUALITY = 0.86

function drawToBlob(bitmap: ImageBitmap): Promise<Blob | null> {
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return Promise.resolve(null)
  context.drawImage(bitmap, 0, 0, width, height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITY))
}

export async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('That file is not an image.')
  }
  if (typeof createImageBitmap !== 'function') return file
  try {
    const bitmap = await createImageBitmap(file)
    const blob = await drawToBlob(bitmap)
    bitmap.close()
    if (!blob) return file
    return blob
  } catch {
    return file
  }
}
