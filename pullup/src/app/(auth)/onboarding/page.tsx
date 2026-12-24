'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AvatarPicker from '@/components/onboarding/AvatarPicker'
import Button from '@/components/ui/Button'
import Chip from '@/components/ui/Chip'
import Input from '@/components/ui/Input'
import Toast from '@/components/ui/Toast'
import { upload } from '@/lib/image'
import { createClient } from '@/lib/supabase/client'

const INTERESTS = ['picnics', 'beach', 'cafés', 'photo walks', 'music', 'sports', 'study', 'just vibing']

export default function OnboardingPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [birth, setBirth] = useState('')
  const [photo, setPhoto] = useState<Blob | null>(null)
  const [into, setInto] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    setBusy(true); setError('')
    try {
      const supabase = createClient()
      const path = await upload('avatars', photo!)
      const { error } = await supabase.rpc('complete_profile', { p_name: name.trim(), p_avatar: path, p_birth: birth })
      if (error) throw error
      if (into.length) {
        const { data: { user } } = await supabase.auth.getUser()
        await supabase.from('profiles').update({ bio: `Into ${into.join(', ')}` }).eq('id', user!.id)
      }
      router.replace('/')
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className="space-y-4 py-8">
      <h1 className="font-display text-3xl font-bold">Make it you</h1>
      <AvatarPicker onPick={setPhoto} />
      <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Your name" />
      <label className="block text-sm text-muted">
        Birth date (18+ only, never shown)
        <Input type="date" value={birth} onChange={(e) => setBirth(e.target.value)} />
      </label>
      <p className="text-sm text-muted">What are you into? (optional)</p>
      <div className="flex flex-wrap gap-2">
        {INTERESTS.map((i) => (
          <Chip key={i} label={i} active={into.includes(i)}
            onClick={() => setInto(into.includes(i) ? into.filter((x) => x !== i) : [...into, i])} />
        ))}
      </div>
      <Toast message={error} />
      <Button onClick={save} disabled={busy || !photo || !name.trim() || !birth}>Let's go</Button>
    </main>
  )
}
