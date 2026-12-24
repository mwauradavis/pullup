'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import FilterChips from '@/components/lobby/FilterChips'
import OfferCard from '@/components/lobby/OfferCard'
import TopBar from '@/components/lobby/TopBar'
import Toast from '@/components/ui/Toast'
import { getPosition, km, type Point } from '@/lib/geo'
import { createClient, HOST } from '@/lib/supabase/client'
import { matchesWhen, type When } from '@/lib/time'
import type { Offer } from '@/types/db'

const CATEGORIES = ['all', 'picnic', 'beach', 'cafe', 'photo_walk', 'concert', 'sports', 'study', 'vibe']
const DISTANCE: Record<string, number> = { anywhere: Infinity, walking: 2, 'short ride': 10 }

export default function LobbyPage() {
  const [offers, setOffers] = useState<Offer[] | null>(null)
  const [me, setMe] = useState<Point | null>(null)
  const [avatar, setAvatar] = useState<string>()
  const [when, setWhen] = useState<When>('all')
  const [what, setWhat] = useState('all')
  const [far, setFar] = useState('anywhere')
  const [freeNow, setFreeNow] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await createClient().from('offers').select(`*, ${HOST}`)
      .eq('cancelled', false).gt('ends_at', new Date().toISOString()).order('starts_at')
    if (error) return setError(error.message)
    setOffers(data as unknown as Offer[])
  }, [])

  useEffect(() => {
    const supabase = createClient()
    load()
    getPosition().then(setMe)
    supabase.auth.getUser().then(({ data: { user } }) =>
      supabase.from('profiles').select('avatar_path').eq('id', user!.id).single()
        .then(({ data }) => setAvatar(data?.avatar_path)))
    const channel = supabase.channel('lobby')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offers' }, () => load())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [load])

  const distance = (o: Offer) =>
    me && o.area_lat !== null && o.area_lng !== null ? km(me, { lat: o.area_lat, lng: o.area_lng }) : null

  const shown = (offers ?? [])
    .filter((o) => o.spots_filled < o.spots_total)
    .filter((o) => matchesWhen(o.starts_at, freeNow ? 'now' : when))
    .filter((o) => what === 'all' || o.category === what)
    .filter((o) => far === 'anywhere' || (distance(o) ?? Infinity) <= DISTANCE[far])
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at) ||
      (a.spots_total - a.spots_filled) - (b.spots_total - b.spots_filled))

  return (
    <main>
      <TopBar freeNow={freeNow} onToggle={() => setFreeNow(!freeNow)} avatar={avatar} />
      <FilterChips options={['all', 'now', 'today', 'tonight', 'weekend']} value={when} onChange={(v) => setWhen(v as When)} />
      <FilterChips options={CATEGORIES} value={what} onChange={setWhat} />
      <FilterChips options={Object.keys(DISTANCE)} value={far} onChange={setFar} />
      {far !== 'anywhere' && !me && <p className="text-sm text-muted">Turn on location to filter by distance.</p>}
      <Toast message={error} />
      <div className="mt-3 space-y-4">
        {offers === null && !error && <p className="text-muted">Loading plans…</p>}
        {offers !== null && shown.length === 0 && (
          <div className="rounded-3xl border border-line bg-surface p-8 text-center">
            <p className="mb-2">It's quiet rn.</p>
            <Link href="/create" className="font-semibold text-lime">Start the plan?</Link>
          </div>
        )}
        {shown.map((o) => <OfferCard key={o.id} offer={o} distance={distance(o)} />)}
      </div>
    </main>
  )
}
