import Link from 'next/link'
import Avatar from '@/components/ui/Avatar'
import SpotCounter from '@/components/lobby/SpotCounter'
import { photoUrl } from '@/lib/supabase/client'
import { timeLabel } from '@/lib/time'
import type { Offer } from '@/types/db'

export const EMOJI: Record<string, string> = {
  picnic: '🧺', beach: '🏖️', cafe: '☕', photo_walk: '📸',
  concert: '🎶', sports: '⚽', study: '📚', vibe: '✨',
}

export function Cover({ offer }: { offer: Offer }) {
  return (
    <div className="relative flex h-40 items-end overflow-hidden rounded-t-3xl bg-gradient-to-br from-violet/60 via-card to-lime/20 p-4">
      {offer.cover_path ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl('covers', offer.cover_path)} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span className="absolute right-4 top-4 text-6xl">{EMOJI[offer.category]}</span>
      )}
      <h2 className="relative font-display text-2xl font-bold tracking-tight drop-shadow-lg">{offer.title}</h2>
    </div>
  )
}

export default function OfferCard({ offer, distance }: { offer: Offer; distance: number | null }) {
  const hot = offer.spots_filled / offer.spots_total >= 0.6 && offer.spots_filled < offer.spots_total
  return (
    <Link href={`/offer/${offer.id}`} className="block rounded-3xl border border-line bg-card active:scale-[0.99]">
      <Cover offer={offer} />
      <div className="space-y-3 p-4">
        <p className="line-clamp-2">{offer.description}</p>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <Avatar path={offer.host?.avatar_path} size={24} />
          <span>{offer.host?.name}</span>
          <span className="rounded-full bg-surface px-2 py-1">{timeLabel(offer.starts_at, offer.ends_at)}</span>
          <span>{offer.area_name}{distance !== null && ` · ${distance.toFixed(1)} km`}</span>
          {hot && <span className="font-semibold text-coral">🔥 Hot</span>}
        </div>
        <SpotCounter offerId={offer.id} filled={offer.spots_filled} total={offer.spots_total} />
      </div>
    </Link>
  )
}
