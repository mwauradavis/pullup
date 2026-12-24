import { photoUrl } from '@/lib/supabase/client'

export default function Avatar({ path, size = 40, name = '' }:
  { path?: string | null; size?: number; name?: string }) {
  if (!path) return <span style={{ width: size, height: size }} className="inline-block rounded-full bg-line" />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photoUrl('avatars', path)} alt={name} width={size} height={size}
      style={{ width: size, height: size }}
      className="rounded-full border-2 border-bg object-cover" />
  )
}
