import { createClient } from '@/lib/supabase/client'

// Centre-crops to a square when asked, then shrinks to a JPEG
export async function compress(file: Blob, size = 512, square = true): Promise<Blob> {
  const img = await createImageBitmap(file)
  const side = Math.min(img.width, img.height)
  const sw = square ? side : img.width
  const sh = square ? side : img.height
  const scale = Math.min(1, size / Math.max(sw, sh))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(sw * scale)
  canvas.height = Math.round(sh * scale)
  canvas.getContext('2d')!.drawImage(
    img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh,
    0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not read photo'))),
      'image/jpeg', 0.85))
}

export async function upload(bucket: 'avatars' | 'covers', blob: Blob) {
  const path = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}.jpg`
  const { error } = await createClient().storage.from(bucket)
    .upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw error
  return path
}
