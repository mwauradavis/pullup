'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Spot = { spot: string; lat: number | null; lng: number | null }

export default function LocationGate({ offerId, joined }: { offerId: string; joined: boolean }) {
  const [spot, setSpot] = useState<Spot | null>(null)
  useEffect(() => {
    if (!joined) return setSpot(null)
    createClient().from('offer_locations').select('spot,lat,lng').eq('offer_id', offerId).maybeSingle()
      .then(({ data }) => setSpot(data as Spot | null))
  }, [offerId, joined])
  if (!joined || !spot) {
    return <div className="rounded-2xl border border-dashed border-line p-4 text-muted">🔒 Join to see the exact spot</div>
  }
  return (
    <div className="rounded-2xl border border-lime/50 bg-lime/10 p-4">
      <p className="text-sm text-lime">You're in. Here's the spot</p>
      <p className="font-semibold">{spot.spot}</p>
      {spot.lat !== null && (
        <a className="text-sm underline" target="_blank" rel="noreferrer"
          href={`https://www.google.com/maps?q=${spot.lat},${spot.lng}`}>Open in Maps</a>
      )}
    </div>
  )
}
