'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import { createClient } from '@/lib/supabase/client'
import type { Person } from '@/types/db'

export default function RecapPage() {
  const { id } = useParams<{ id: string }>()
  const [title, setTitle] = useState('')
  const [people, setPeople] = useState<Person[]>([])
  const [note, setNote] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.from('offers').select('title').eq('id', id).maybeSingle().then(({ data }) => setTitle(data?.title ?? ''))
    supabase.from('attendees').select('profiles(name,avatar_path)').eq('offer_id', id)
      .then(({ data }) => setPeople(((data ?? []) as unknown as { profiles: Person }[]).map((r) => r.profiles)))
  }, [id])

  async function share() {
    const text = `I pulled up to "${title}". See what's happening near you: ${location.origin}`
    if (navigator.share) await navigator.share({ text }).catch(() => {})
    else { await navigator.clipboard.writeText(text); setNote('Copied') }
  }

  return (
    <main className="space-y-4 py-4">
      <Link href={`/offer/${id}`} className="text-muted">← Back to plan</Link>
      <div className="space-y-4 rounded-3xl border border-line bg-gradient-to-br from-violet/40 via-card to-lime/20 p-6 text-center">
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        <div className="flex flex-wrap justify-center gap-3">
          {people.map((p) => (
            <figure key={p.avatar_path}><Avatar path={p.avatar_path} size={64} name={p.name} />
              <figcaption className="text-xs">{p.name}</figcaption></figure>
          ))}
        </div>
        <p className="text-sm text-muted">made on Pull Up</p>
      </div>
      <Button onClick={share}>Share</Button>
      {note && <p role="status" className="text-center">{note}</p>}
    </main>
  )
}
