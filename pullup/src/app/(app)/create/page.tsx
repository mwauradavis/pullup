'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Chip from '@/components/ui/Chip'
import Input, { Textarea } from '@/components/ui/Input'
import Toast from '@/components/ui/Toast'
import { getPosition, type Point } from '@/lib/geo'
import { compress, upload } from '@/lib/image'
import { createClient } from '@/lib/supabase/client'

const CATEGORIES = ['picnic', 'beach', 'cafe', 'photo_walk', 'concert', 'sports', 'study', 'vibe']

export default function CreatePage() {
  const router = useRouter()
  const [category, setCategory] = useState('vibe')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [when, setWhen] = useState<'now' | 'later'>('now')
  const [time, setTime] = useState('')
  const [area, setArea] = useState('')
  const [spot, setSpot] = useState('')
  const [pin, setPin] = useState<Point | null>(null)
  const [spots, setSpots] = useState(5)
  const [cover, setCover] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const ready = title.trim() && description.trim() && area.trim() && spot.trim() && (when === 'now' || time)

  async function addPin() {
    const p = await getPosition()
    if (p) setPin(p)
    else setError("Couldn't get your location. The written spot is enough.")
  }

  async function publish() {
    setBusy(true); setError('')
    try {
      const starts = when === 'now' ? new Date() : new Date(time)
      const ends = new Date(starts.getTime() + 3 * 3600000) // plans last 3 hours
      if (ends.getTime() <= Date.now()) throw new Error('Pick a time in the future')
      const path = cover ? await upload('covers', await compress(cover, 1200, false)) : null
      const { data, error } = await createClient().rpc('create_offer', {
        p_title: title.trim(), p_description: description.trim(), p_category: category,
        p_starts: starts.toISOString(), p_ends: ends.toISOString(), p_area: area.trim(),
        p_area_lat: pin?.lat ?? null, p_area_lng: pin?.lng ?? null, p_spots: spots,
        p_spot: spot.trim(), p_lat: pin?.lat ?? null, p_lng: pin?.lng ?? null, p_cover: path,
      })
      if (error) throw error
      router.push(`/offer/${data}`)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className="space-y-4 py-6">
      <h1 className="font-display text-3xl font-bold">Start a plan</h1>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c.replace('_', ' ')} active={category === c} onClick={() => setCategory(c)} />
        ))}
      </div>
      <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder="Title" />
      <Textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000}
        placeholder="What's the vibe? What should people bring?" />
      <div className="flex gap-2">
        <Chip label="Now" active={when === 'now'} onClick={() => setWhen('now')} />
        <Chip label="Pick a time" active={when === 'later'} onClick={() => setWhen('later')} />
      </div>
      {when === 'later' && <Input type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} />}
      <Input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Neighbourhood (public)" />
      <Input value={spot} onChange={(e) => setSpot(e.target.value)} placeholder="Exact spot" />
      <p className="text-sm text-muted">The exact spot is shared with members after they join. Pick a public place.</p>
      <Button type="button" variant="ghost" onClick={addPin}>
        {pin ? '📍 Pin added' : "I'm there now, add a pin"}
      </Button>
      <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-4">
        <span>Spots, including you</span>
        <div className="flex items-center gap-4 text-xl">
          <button aria-label="Fewer spots" onClick={() => setSpots(Math.max(2, spots - 1))}>−</button>
          <span className="font-display font-bold">{spots}</span>
          <button aria-label="More spots" onClick={() => setSpots(Math.min(10, spots + 1))}>+</button>
        </div>
      </div>
      <label className="block text-sm text-muted">
        Cover photo (optional)
        <input type="file" accept="image/*" className="mt-1 block" onChange={(e) => setCover(e.target.files?.[0] ?? null)} />
      </label>
      <Toast message={error} />
      <Button onClick={publish} disabled={busy || !ready}>Publish</Button>
    </main>
  )
}
