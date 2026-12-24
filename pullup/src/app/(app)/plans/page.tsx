'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { timeLabel } from '@/lib/time'
import type { Offer } from '@/types/db'

export default function PlansPage() {
  const [rows, setRows] = useState<{ role: string; offers: Offer }[] | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) =>
      supabase.from('attendees').select('role,offers(*)').eq('user_id', user!.id)
        .then(({ data }) => setRows((data ?? []) as unknown as { role: string; offers: Offer }[])))
  }, [])

  const past = (o: Offer) => o.cancelled || new Date(o.ends_at) <= new Date()
  const groups = {
    Hosting: (rows ?? []).filter((r) => r.role === 'host' && !past(r.offers)),
    Joined: (rows ?? []).filter((r) => r.role === 'member' && !past(r.offers)),
    Past: (rows ?? []).filter((r) => past(r.offers)),
  }

  return (
    <main className="space-y-4 py-6">
      <h1 className="font-display text-3xl font-bold">My plans</h1>
      {rows === null && <p className="text-muted">Loading…</p>}
      {rows?.length === 0 && <p className="text-muted">No plans yet. Check the lobby.</p>}
      {Object.entries(groups).map(([name, list]) => list.length > 0 && (
        <section key={name} className="space-y-2">
          <h2 className="text-muted">{name}</h2>
          {list.map(({ offers: o }) => (
            <Link key={o.id} href={`/offer/${o.id}`} className="block rounded-2xl border border-line bg-surface p-4">
              <p className="font-semibold">{o.title}</p>
              <p className="text-sm text-muted">{o.cancelled ? 'Cancelled' : timeLabel(o.starts_at, o.ends_at)} · {o.area_name}</p>
            </Link>
          ))}
        </section>
      ))}
    </main>
  )
}
