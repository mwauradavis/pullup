'use client'
import { useEffect, useState } from 'react'
import Avatar from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'

export default function SpotCounter({ offerId, filled, total }:
  { offerId: string; filled: number; total: number }) {
  const [faces, setFaces] = useState<string[]>([])
  useEffect(() => {
    createClient().rpc('offer_faces', { o: offerId })
      .then(({ data }) => setFaces((data as string[] | null) ?? []))
  }, [offerId, filled])
  const left = total - filled
  return (
    <div className="flex items-center gap-3">
      <p className="font-display text-3xl font-bold">
        {filled}<span className="text-muted">/{total}</span>
        <span className="ml-1 text-sm font-medium text-muted">joined</span>
      </p>
      <div className="flex -space-x-2">
        {faces.map((f) => <Avatar key={f} path={f} size={30} />)}
      </div>
      {left > 0 && left <= 2 && (
        <span className="ml-auto animate-pulse text-sm font-semibold text-coral">{left} left</span>
      )}
      {left <= 0 && <span className="ml-auto text-sm text-coral">Packed</span>}
    </div>
  )
}
