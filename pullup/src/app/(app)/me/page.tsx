'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AvatarPicker from '@/components/onboarding/AvatarPicker'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Input, { Textarea } from '@/components/ui/Input'
import { upload } from '@/lib/image'
import { createClient } from '@/lib/supabase/client'
import type { Person } from '@/types/db'

export default function MePage() {
  const router = useRouter()
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [avatar, setAvatar] = useState('')
  const [photo, setPhoto] = useState<Blob | null>(null)
  const [blocked, setBlocked] = useState<{ blocked_id: string; profiles: Person }[]>([])
  const [note, setNote] = useState('')

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    setId(user!.id)
    const { data } = await supabase.from('profiles').select('name,bio,avatar_path').eq('id', user!.id).single()
    setName(data?.name ?? ''); setBio(data?.bio ?? ''); setAvatar(data?.avatar_path ?? '')
    const b = await supabase.from('blocks').select('blocked_id,profiles!blocks_blocked_id_fkey(name,avatar_path)')
    setBlocked((b.data ?? []) as unknown as { blocked_id: string; profiles: Person }[])
  }, [])

  useEffect(() => { load() }, [load])

  async function save() {
    try {
      const path = photo ? await upload('avatars', photo) : avatar
      const { error } = await createClient().from('profiles')
        .update({ name: name.trim(), bio, avatar_path: path }).eq('id', id)
      if (error) throw error
      setAvatar(path); setPhoto(null); setNote('Saved')
    } catch (e) {
      setNote((e as Error).message)
    }
  }

  async function unblock(other: string) {
    await createClient().from('blocks').delete().eq('blocker_id', id).eq('blocked_id', other)
    load()
  }

  async function logout() {
    await createClient().auth.signOut()
    router.replace('/login')
  }

  async function remove() {
    if (!confirm('Delete your account and your plans? This cannot be undone.')) return
    const { error } = await createClient().rpc('delete_my_account')
    if (error) return setNote(error.message)
    logout()
  }

  return (
    <main className="space-y-4 py-6">
      <h1 className="font-display text-3xl font-bold">Me</h1>
      <div className="flex justify-center"><Avatar path={avatar} size={96} name={name} /></div>
      <details><summary className="cursor-pointer text-center text-violet">Change photo</summary>
        <div className="pt-3"><AvatarPicker onPick={setPhoto} /></div>
      </details>
      <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Name" />
      <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio (optional)" />
      <Button onClick={save} disabled={!name.trim()}>Save</Button>
      {note && <p role="status" className="text-center">{note}</p>}
      {blocked.length > 0 && <h2 className="text-muted">Blocked</h2>}
      {blocked.map((b) => (
        <div key={b.blocked_id} className="flex items-center gap-3">
          <Avatar path={b.profiles.avatar_path} size={32} /><span>{b.profiles.name}</span>
          <button onClick={() => unblock(b.blocked_id)} className="ml-auto text-sm text-violet">Unblock</button>
        </div>
      ))}
      <Link href="/safety" className="block text-muted underline">Safety</Link>
      <Button variant="ghost" onClick={logout}>Log out</Button>
      <Button variant="danger" onClick={remove}>Delete account</Button>
    </main>
  )
}
