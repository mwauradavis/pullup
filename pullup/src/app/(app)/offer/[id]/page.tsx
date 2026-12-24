'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Cover } from '@/components/lobby/OfferCard'
import SpotCounter from '@/components/lobby/SpotCounter'
import HostCard from '@/components/offer/HostCard'
import JoinButton from '@/components/offer/JoinButton'
import LocationGate from '@/components/offer/LocationGate'
import BlockButton from '@/components/safety/BlockButton'
import ReportSheet from '@/components/safety/ReportSheet'
import Button from '@/components/ui/Button'
import { createClient, HOST } from '@/lib/supabase/client'
import { timeLabel } from '@/lib/time'
import type { Offer } from '@/types/db'

export default function OfferPage() {
  const { id } = useParams<{ id: string }>()
  const [offer, setOffer] = useState<Offer | null>()
  const [me, setMe] = useState('')
  const [joined, setJoined] = useState(false)
  const [removed, setRemoved] = useState(false)

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const uid = user!.id
    const [o, a, r] = await Promise.all([
      supabase.from('offers').select(`*, ${HOST}`).eq('id', id).maybeSingle(),
      supabase.from('attendees').select('user_id').eq('offer_id', id).eq('user_id', uid).maybeSingle(),
      supabase.from('removals').select('user_id').eq('offer_id', id).eq('user_id', uid).maybeSingle(),
    ])
    setMe(uid)
    setOffer(o.data as unknown as Offer | null)
    setJoined(!!a.data)
    setRemoved(!!r.data)
  }, [id])

  useEffect(() => {
    const supabase = createClient()
    load()
    const channel = supabase.channel(`offer-${id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'offers', filter: `id=eq.${id}` }, () => load())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [id, load])

  if (offer === undefined) return <p className="py-10 text-muted">Loading…</p>
  if (offer === null) return <p className="py-10">This plan isn't available.</p>

  const isHost = offer.host_id === me
  const closed = offer.cancelled || new Date(offer.ends_at) <= new Date()

  async function cancel() {
    if (!confirm('Cancel this plan for everyone?')) return
    const { error } = await createClient().rpc('cancel_offer', { o: id })
    if (error) alert(error.message)
    load()
  }

  return (
    <main className="space-y-4 py-4">
      <Link href="/" className="text-muted">← Lobby</Link>
      {removed && <p className="rounded-2xl border border-coral p-4">You were removed from this plan</p>}
      {closed && <p className="rounded-2xl border border-line p-4 text-muted">{offer.cancelled ? 'Cancelled' : 'This plan has ended'}</p>}
      <div className="rounded-3xl border border-line bg-card"><Cover offer={offer} />
        <div className="space-y-2 p-4">
          <p className="text-sm text-muted">
            {offer.category.replace('_', ' ')} · {timeLabel(offer.starts_at, offer.ends_at)} · {offer.area_name}
          </p>
          <p className="whitespace-pre-wrap">{offer.description}</p>
        </div>
      </div>
      <SpotCounter offerId={offer.id} filled={offer.spots_filled} total={offer.spots_total} />
      <HostCard hostId={offer.host_id} host={offer.host} />
      {!removed && <LocationGate offerId={offer.id} joined={joined} />}
      {joined && (
        <div className="grid grid-cols-2 gap-3">
          <Link href={`/offer/${id}/chat`}><Button>Open chat</Button></Link>
          <Link href={`/offer/${id}/members`}><Button variant="ghost">Members</Button></Link>
        </div>
      )}
      {joined && closed && <Link href={`/offer/${id}/recap`} className="block text-center text-violet">See the recap</Link>}
      {!isHost && !removed && !closed && (
        <JoinButton offerId={offer.id} joined={joined} full={offer.spots_filled >= offer.spots_total} onChange={load} />
      )}
      {isHost && !closed && <Button variant="danger" onClick={cancel}>Cancel plan</Button>}
      <div className="flex flex-wrap gap-4">
        <ReportSheet offerId={offer.id} targetId={offer.host_id} />
        {!isHost && <BlockButton userId={offer.host_id} />}
      </div>
    </main>
  )
}
